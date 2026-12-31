"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { AstronautAvatar } from "./AstronautAvatar";
import { stepVerticalPhysics } from "@moon-paati/game-core";
import { PaatiNpc } from "./PaatiNpc";
import { SettlementCrewNpcs } from "./SettlementCrewNpcs";
import { AlienEnemies } from "./AlienEnemies";
import PromotedSketchfabCluster from "./PromotedSketchfabCluster";
import Phase13YAssetCluster from "./Phase13YAssetCluster";
import { Phase13ZIbl } from "@/components/graphics/Phase13ZIbl";
import { Phase13ZDiagnostics } from "@/components/graphics/Phase13ZDiagnostics";
import {
  Phase13ZAmbientVfx,
  Phase13ZBiomeTerrain,
  Phase13ZHologramConsole,
} from "@/components/graphics/Phase13ZEnvironment";
import { GlbModel } from "./GlbModel";
import { LunarTerrain3D, terrainHeight } from "./LunarTerrain3D";
import { Ingredient3DModel, LunarCoin3D } from "./Ingredient3DModel";
import { LunarShops3D, LUNAR_SHOPS } from "./LunarShops3D";
import { O2City3D } from "./O2City3D";
import { MarsDioramaOutpost } from "./MarsDioramaOutpost";
import { DistanceCull } from "./DistanceCull";
import { FloatingEarth3D, MilkyWayGalaxy3D, NeedSomeSpace3D } from "./SpacePointClouds";
import { MoonForest3D } from "./MoonForest3D";
import { VipMoonCity3D } from "./VipMoonCity3D";
import {
  CrystalObservatory3D,
  LunarGolfClub3D,
  LunarHoverArena3D,
} from "./MoonGolfAndArena3D";
import {
  CYBER_CITY_POS,
  CityDeliveryPartner,
  CyberCity3D,
  DOCKSIDE_CITY_POS,
  DeliveryBay3D,
  DocksideCity3D,
  JAPANESE_TEMPLE_POS,
  JapaneseTemple3D,
  PERSIAN_CITY_POS,
  PersianCity3D,
} from "./ExpandedCities3D";
import {
  ARCTIC_POS,
  ArcticStation3D,
  CASTLE_POS,
  CITADEL_POS,
  DesertCitadel3D,
  DomeStadium3D,
  FantasyCastle3D,
  LIGHTHOUSE_POS,
  LighthouseHarbor3D,
  MINING_POS,
  MiningOutpost3D,
  NEO_TOKYO_POS,
  NeoTokyoCity3D,
  SPACEPORT_POS,
  STADIUM_POS,
  SpaceportBase3D,
} from "./MegaCitiesExpansion3D";
import {
  ACROPOLIS_POS,
  AcropolisCity3D,
  BIODOME_POS,
  BiodomeColony3D,
  CARGO_PORT_POS,
  CATHEDRAL_POS,
  CargoPortCity3D,
  CathedralRuins3D,
  MayanPyramidCity3D,
  NEON_MARKET_POS,
  NeonMarketCity3D,
  PYRAMID_POS,
  ROADSIDE_LANDMARKS,
  RoadsideLandmark3D,
  SKY_ISLAND_POS,
  SOLAR_FARM_POS,
  STEAMPUNK_POS,
  SkyIslandCity3D,
  SolarFarmCity3D,
  SteampunkCity3D,
  WINDMILL_POS,
  WindmillVillage3D,
} from "./FrontierCities3D";
import { LivingWorld3D } from "./LivingWorld3D";
import { HuntWorld3D } from "./HuntWorld3D";
import { OuterSectorsTerrain3D } from "./OuterSectorsTerrain3D";
import { EcosystemAndBossArenas3D } from "./EcosystemAndBossArenas3D";
import { RaceTrack3D } from "./RaceTrack3D";
import { LocationNameBoards3D } from "./LocationNameBoards3D";
import { FarSpacePlanets3D } from "./FarSpacePlanets3D";
import { MoonBaseModules3D } from "./MoonBaseModules3D";
import { MoonExpansionBatch6_3D } from "./MoonExpansionBatch6_3D";
import { MoonExpansionBatch7_3D } from "./MoonExpansionBatch7_3D";
import { MoonExpansionBatch8_3D } from "./MoonExpansionBatch8_3D";
import { MoonExpansionBatch9_3D } from "./MoonExpansionBatch9_3D";
import { MoonExpansionBatch10_3D } from "./MoonExpansionBatch10_3D";
import { MoonExpansionBatch11_3D } from "./MoonExpansionBatch11_3D";
import { MoonExpansionBatch12_3D } from "./MoonExpansionBatch12_3D";
import { MoonExpansionBatch13_3D } from "./MoonExpansionBatch13_3D";
import { MoonExpansionBatch14_3D } from "./MoonExpansionBatch14_3D";
import { MoonExpansionBatch15_3D } from "./MoonExpansionBatch15_3D";
import { MoonExpansionBatch16_3D } from "./MoonExpansionBatch16_3D";
import { MoonExpansionBatch17_3D } from "./MoonExpansionBatch17_3D";
import { MoonExpansionBatch18_3D } from "./MoonExpansionBatch18_3D";
import { MoonExpansionBatch19_3D } from "./MoonExpansionBatch19_3D";
import { MoonExpansionBatch20_3D } from "./MoonExpansionBatch20_3D";
import { MoonExpansionBatch21_3D } from "./MoonExpansionBatch21_3D";
import { MoonExpansionBatch22_3D } from "./MoonExpansionBatch22_3D";
import { MoonExpansionBatch23_3D } from "./MoonExpansionBatch23_3D";
import { MoonExpansionBatch24_3D } from "./MoonExpansionBatch24_3D";
import { MoonExpansionBatch25_3D } from "./MoonExpansionBatch25_3D";
import { MoonExpansionBatch26_3D } from "./MoonExpansionBatch26_3D";
import { MoonExpansionBatch27_3D } from "./MoonExpansionBatch27_3D";
import { MoonExpansionBatch28_3D } from "./MoonExpansionBatch28_3D";
import { MoonExpansionBatch29_3D } from "./MoonExpansionBatch29_3D";
import { MoonExpansionBatch30_3D } from "./MoonExpansionBatch30_3D";
import { MoonExpansionBatch31_3D } from "./MoonExpansionBatch31_3D";
import { MoonExpansionBatch32_3D } from "./MoonExpansionBatch32_3D";
import { MoonExpansionBatch33_3D } from "./MoonExpansionBatch33_3D";
import { MoonExpansionBatch34_3D } from "./MoonExpansionBatch34_3D";
import { MoonExpansionBatch35_3D } from "./MoonExpansionBatch35_3D";
import { MoonExpansionBatch36_3D } from "./MoonExpansionBatch36_3D";
import { MoonExpansionBatch37_3D } from "./MoonExpansionBatch37_3D";
import { MoonExpansionBatch38_3D } from "./MoonExpansionBatch38_3D";
import { MoonExpansionBatch39_3D } from "./MoonExpansionBatch39_3D";
import { MoonExpansionBatch40_3D } from "./MoonExpansionBatch40_3D";
import { MoonExpansionBatch41_3D } from "./MoonExpansionBatch41_3D";
import { MoonExpansionBatch42_3D } from "./MoonExpansionBatch42_3D";
import { MoonExpansionBatch43_3D } from "./MoonExpansionBatch43_3D";
import { MoonExpansionBatch44_3D } from "./MoonExpansionBatch44_3D";
import { MoonExpansionBatch45_3D } from "./MoonExpansionBatch45_3D";
import { MoonExpansionBatch46_3D } from "./MoonExpansionBatch46_3D";
import { MoonExpansionBatch47_3D } from "./MoonExpansionBatch47_3D";
import { MoonExpansionBatch48_3D } from "./MoonExpansionBatch48_3D";
import { MoonExpansionBatch49_3D } from "./MoonExpansionBatch49_3D";
import { MoonExpansionBatch50_3D } from "./MoonExpansionBatch50_3D";
import { MoonExpansionBatch51_3D } from "./MoonExpansionBatch51_3D";
import { MoonExpansionBatch52_3D } from "./MoonExpansionBatch52_3D";
import {
  ActivePetFollower3D,
  ExpeditionCaves3D,
  LunarAmusementPark3D,
  MoonPetWorld3D,
  PlayerHomePlot3D,
} from "./Phase8World3D";
import {
  LunarSportsComplex3D,
  LunarWaterPark3D,
  MUSIC_STUDIO_POS,
  MusicStudio3D,
  SPORTS_COMPLEX_POS,
  WATER_PARK_POS,
} from "./Phase9World3D";
import {
  DynamicAtmosphere,
  OrbitalMegacityBackdrop3D,
  type QualityTier,
  type TimeOfDayMode,
  type WeatherMode,
} from "./AtmosphereAndSkyline3D";
import { CityTrafficAndMetro3D } from "./CityTrafficAndMetro3D";
import type { VehicleStyle } from "./EnvironmentPanelModal";
import {
  AMUSEMENT_PARK_POS,
  HOME_PLOT_POS,
  LIVING_NPCS,
  PET_WORLD_POS,
  type ExpeditionSiteDef,
  type OwnedPet,
  type PlacedFurniture,
} from "@moon-paati/game-core";
import { getAssetPath } from "@/lib/assetPath";
import { INGREDIENT_CATALOG } from "@moon-paati/game-core";
import type {
  AlienEnemyState,
  AnimationState,
  AstronautCustomization,
  RemotePlayerState,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";

const SOLID_OBSTACLES: Array<[number, number, number]> = [
  [-185, 195, 6.2],  // Wooden Frontier Cabin
  [-245, -55, 12.0], // Abandoned City Street Ruins
  [185, 195, 4.2],   // Obsidian Bastet Statue
  [0, 285, 8.2],     // Living Swamp Cabin
  [320, -245, 8.5],  // Command Loft Office
  [-18, -4, 3.8],    // Apollo Supply & Research Station
  [0, -8.5, 2.2],    // Paati's Kitchen Stove Counter
  [-130, -125, 4.8], // MoonBrew Shop
  [130, -125, 4.8],  // OrbitTech Shop
  [-130, 125, 4.8],  // LunarPharma Shop
  [130, 125, 4.8],   // LunarMart Shop
  [-165, 15, 4.8],   // SpiceBazaar Shop
  [165, 15, 4.8],    // CraterOrchard Shop
  [-46, -52, 2.8],   // Radio Relay Tower
  [0, -185, 3.2],    // North Portal Gateway
];

export interface InteractableTarget {
  id: string;
  label: string;
  kind: "paati" | "stove" | "ingredient" | "oxygen" | "irrigation" | "shop" | "vehicle_bike" | "vehicle_car" | "vehicle_scooter" | "npc";
  itemId?: string;
  npcId?: string;
  position: [number, number, number];
}

export const WORLD_INTERACTABLES: InteractableTarget[] = [
  { id: "paati_npc", label: "Talk to Paati", kind: "paati", position: [0, 0, -6.5] },
  { id: "kitchen_stove", label: "Cook at Paati's Stove", kind: "stove", position: [1.8, 0, -7.2] },
  { id: "greenhouse_irrigation", label: "Activate Greenhouse Irrigation", kind: "irrigation", position: [15.5, 0, -4.5] },
  { id: "node_rice", label: "Collect Starlight Rice", kind: "ingredient", itemId: "starlight_rice", position: [18.5, 0, -2.5] },
  { id: "node_curry", label: "Collect Moon Curry Leaves", kind: "ingredient", itemId: "moon_curry_leaves", position: [20.2, 0, -5.2] },
  { id: "node_tomato", label: "Collect Fresh Tomato", kind: "ingredient", itemId: "crater_tomato", position: [17.2, 0, -6.0] },
  { id: "node_chili", label: "Collect Green Chili", kind: "ingredient", itemId: "green_chili", position: [19.8, 0, -1.8] },
  { id: "node_onion", label: "Collect Crater Onion", kind: "ingredient", itemId: "crater_onion", position: [-1.5, 0, 17.5] },
  { id: "node_oil", label: "Collect Cooking Oil", kind: "ingredient", itemId: "cooking_oil", position: [-18.5, 0, -1.5] },
  { id: "node_beans", label: "Collect Roasted Moon Beans", kind: "ingredient", itemId: "roasted_moon_beans", position: [-19.8, 0, -5.5] },
  { id: "node_health", label: "Pick Up Space Health Kit", kind: "ingredient", itemId: "health_kit", position: [-16.0, 0, -6.2] },
  { id: "oxygen_console", label: "Repair Oxygen & Supply Lock", kind: "oxygen", position: [-17.8, 0, -4.0] },
  { id: "node_pepper", label: "Collect Cosmic Pepper", kind: "ingredient", itemId: "cosmic_pepper", position: [18.5, 0, 18.0] },
  // Vegetables & Fruits along the lunar paths toward the 6 distant shops
  { id: "trail_nw_1", label: "Collect Crater Tomato", kind: "ingredient", itemId: "crater_tomato", position: [-12, 0, -13] },
  { id: "trail_nw_2", label: "Collect Roasted Moon Beans", kind: "ingredient", itemId: "roasted_moon_beans", position: [-23, 0, -23] },
  { id: "trail_ne_1", label: "Collect Green Chili", kind: "ingredient", itemId: "green_chili", position: [13, 0, -13] },
  { id: "trail_ne_2", label: "Collect Cosmic Pepper", kind: "ingredient", itemId: "cosmic_pepper", position: [24, 0, -22] },
  { id: "trail_sw_1", label: "Collect Crater Onion", kind: "ingredient", itemId: "crater_onion", position: [-14, 0, 14] },
  { id: "trail_sw_2", label: "Collect Moon Curry Leaves", kind: "ingredient", itemId: "moon_curry_leaves", position: [-24, 0, 23] },
  { id: "trail_se_1", label: "Collect Starlight Rice", kind: "ingredient", itemId: "starlight_rice", position: [13, 0, 13] },
  { id: "trail_se_2", label: "Collect Crater Tomato", kind: "ingredient", itemId: "crater_tomato", position: [25, 0, 24] },
  { id: "trail_w_1", label: "Collect Green Chili", kind: "ingredient", itemId: "green_chili", position: [-30, 0, 2] },
  { id: "trail_e_1", label: "Collect Crater Onion", kind: "ingredient", itemId: "crater_onion", position: [30, 0, 2] },
  // Extra Vegetables, Fruits & Cooking Ingredients all over the Moon (all 4 directions & landmarks)
  { id: "moon_n_rice", label: "Collect Starlight Rice (North)", kind: "ingredient", itemId: "starlight_rice", position: [-6, 0, -42] },
  { id: "moon_n_tom", label: "Collect Fresh Tomato (North)", kind: "ingredient", itemId: "crater_tomato", position: [8, 0, -48] },
  { id: "moon_n_chili", label: "Collect Green Chili (Moon Forest)", kind: "ingredient", itemId: "green_chili", position: [4, 0, -118] },
  { id: "moon_n_curry", label: "Collect Moon Curry (Moon Forest)", kind: "ingredient", itemId: "moon_curry_leaves", position: [-10, 0, -124] },
  { id: "moon_s_onion", label: "Collect Crater Onion (South)", kind: "ingredient", itemId: "crater_onion", position: [6, 0, 48] },
  { id: "moon_s_beans", label: "Collect Moon Beans (South)", kind: "ingredient", itemId: "roasted_moon_beans", position: [-10, 0, 56] },
  { id: "moon_s_oil", label: "Collect Cooking Oil (Swamp Cabin)", kind: "ingredient", itemId: "cooking_oil", position: [4, 0, 128] },
  { id: "moon_s_rice", label: "Collect Starlight Rice (Swamp)", kind: "ingredient", itemId: "starlight_rice", position: [-8, 0, 132] },
  { id: "moon_w_tom", label: "Collect Fresh Tomato (West)", kind: "ingredient", itemId: "crater_tomato", position: [-52, 0, 4] },
  { id: "moon_w_curry", label: "Collect Moon Curry (Street Ruins)", kind: "ingredient", itemId: "moon_curry_leaves", position: [-86, 0, -24] },
  { id: "moon_w_pepper", label: "Collect Cosmic Pepper (Monument)", kind: "ingredient", itemId: "cosmic_pepper", position: [-142, 0, 6] },
  { id: "moon_e_beans", label: "Collect Moon Beans (East)", kind: "ingredient", itemId: "roasted_moon_beans", position: [54, 0, 6] },
  { id: "moon_e_oil", label: "Collect Cooking Oil (CraterOrchard)", kind: "ingredient", itemId: "cooking_oil", position: [78, 0, 12] },
  { id: "moon_e_chili", label: "Collect Green Chili (Alien World)", kind: "ingredient", itemId: "green_chili", position: [142, 0, 6] },
  { id: "moon_nw_o2_rice", label: "Collect Starlight Rice (O2 City)", kind: "ingredient", itemId: "starlight_rice", position: [-102, 0, -108] },
  { id: "moon_nw_o2_tom", label: "Collect Fresh Tomato (O2 City)", kind: "ingredient", itemId: "crater_tomato", position: [-112, 0, -96] },
  { id: "moon_nw_shop_onion", label: "Collect Crater Onion (MoonBrew)", kind: "ingredient", itemId: "crater_onion", position: [-56, 0, -52] },
  { id: "moon_ne_vip_curry", label: "Collect Moon Curry (VIP City)", kind: "ingredient", itemId: "moon_curry_leaves", position: [68, 0, -142] },
  { id: "moon_ne_vip_beans", label: "Collect Moon Beans (VIP City)", kind: "ingredient", itemId: "roasted_moon_beans", position: [78, 0, -138] },
  { id: "moon_ne_shop_pepper", label: "Collect Cosmic Pepper (OrbitTech)", kind: "ingredient", itemId: "cosmic_pepper", position: [54, 0, -54] },
  { id: "moon_ne_wok_chili", label: "Collect Green Chili (Food Stall)", kind: "ingredient", itemId: "green_chili", position: [38, 0, -20] },
  { id: "moon_ne_loft_oil", label: "Collect Cooking Oil (Command Loft)", kind: "ingredient", itemId: "cooking_oil", position: [118, 0, -118] },
  { id: "moon_sw_pharma_hp", label: "Pick Up Health Kit (LunarPharma)", kind: "ingredient", itemId: "health_kit", position: [-56, 0, 52] },
  { id: "moon_sw_cabin_onion", label: "Collect Crater Onion (Cabin)", kind: "ingredient", itemId: "crater_onion", position: [-72, 0, 78] },
  { id: "moon_sw_vel_pepper", label: "Collect Cosmic Pepper (Sanctuary)", kind: "ingredient", itemId: "cosmic_pepper", position: [-118, 0, 118] },
  { id: "moon_se_mart_rice", label: "Collect Starlight Rice (LunarMart)", kind: "ingredient", itemId: "starlight_rice", position: [56, 0, 52] },
  { id: "moon_se_cat_oil", label: "Collect Cooking Oil (Bastet)", kind: "ingredient", itemId: "cooking_oil", position: [74, 0, 78] },
  { id: "moon_se_mars_tom", label: "Collect Fresh Tomato (Mars)", kind: "ingredient", itemId: "crater_tomato", position: [118, 0, 118] },
  // Floating Zero-G Space Vegetables, Fruits & Spices (high in space orbital lanes!)
  { id: "space_1_tom", label: "Space Tomato (Zero-G Orbit)", kind: "ingredient", itemId: "crater_tomato", position: [8, 3.2, -16] },
  { id: "space_2_onion", label: "Space Onion (Zero-G Orbit)", kind: "ingredient", itemId: "crater_onion", position: [-22, 3.4, 18] },
  { id: "space_3_chili", label: "Space Green Chili (Zero-G)", kind: "ingredient", itemId: "green_chili", position: [22, 3.2, 22] },
  { id: "space_4_rice", label: "Space Starlight Rice (Zero-G)", kind: "ingredient", itemId: "starlight_rice", position: [0, 3.6, -34] },
  { id: "space_5_curry", label: "Space Curry Leaf (Zero-G)", kind: "ingredient", itemId: "moon_curry_leaves", position: [-36, 3.5, -28] },
  { id: "space_6_pepper", label: "Space Cosmic Pepper (Zero-G)", kind: "ingredient", itemId: "cosmic_pepper", position: [42, 3.8, -38] },
  { id: "space_7_beans", label: "Space Moon Beans (Zero-G)", kind: "ingredient", itemId: "roasted_moon_beans", position: [-42, 3.4, 34] },
  { id: "space_8_oil", label: "Space Cooking Oil (Zero-G)", kind: "ingredient", itemId: "cooking_oil", position: [44, 3.6, 36] },
  { id: "space_9_tom", label: "Space Tomato (Far North)", kind: "ingredient", itemId: "crater_tomato", position: [18, 3.8, -88] },
  { id: "space_10_onion", label: "Space Onion (Far South)", kind: "ingredient", itemId: "crater_onion", position: [-18, 3.8, 88] },
  { id: "space_11_chili", label: "Space Green Chili (Far West)", kind: "ingredient", itemId: "green_chili", position: [-122, 3.8, -6] },
  { id: "space_12_rice", label: "Space Starlight Rice (Far East)", kind: "ingredient", itemId: "starlight_rice", position: [122, 3.8, -6] },
  { id: "vehicle_bike_pad", label: "Ride Hover Space Bike", kind: "vehicle_bike", position: [-6.5, 0, 5.5] },
  { id: "vehicle_car_pad", label: "Drive Lunar Rover Car", kind: "vehicle_car", position: [6.8, 0, 5.5] },
  { id: "vehicle_scooter_pad", label: "Ride Express Delivery Scooter", kind: "vehicle_scooter", position: [8.25, 0, -1.45] },
  ...LIVING_NPCS.map((npc) => ({
    id: npc.id,
    label: `Talk to ${npc.name} (${npc.roleLabel})`,
    kind: "npc" as const,
    npcId: npc.id,
    position: npc.home,
  })),
  ...LUNAR_SHOPS.map((shop) => ({
    id: `shop_${shop.id}`,
    label: `Browse ${shop.name} (${shop.subtitle})`,
    kind: "shop" as const,
    position: [shop.position[0], 0, shop.position[2]] as [number, number, number],
  })),
];

export const WORLD_COINS: Array<{ id: string; position: [number, number, number] }> = [
  { id: "coin_1", position: [4, 0, -2] },
  { id: "coin_2", position: [7, 0, -2.5] },
  { id: "coin_3", position: [10, 0, -3] },
  { id: "coin_4", position: [0, 0, 7] },
  { id: "coin_5", position: [0, 0, 11] },
  { id: "coin_6", position: [-6, 0, -11.5] },
  { id: "coin_7", position: [6, 0, -11.5] },
  { id: "coin_8", position: [-14, 0, -14] },
  { id: "coin_9", position: [14, 0, -14] },
  { id: "coin_10", position: [-14, 0, 14] },
  { id: "coin_11", position: [14, 0, 14] },
];

interface LunarSettlementSceneProps {
  customization: AstronautCustomization;
  displayName: string;
  remotePlayers: RemotePlayerState[];
  worldState: SharedWorldState | null;
  aliens: AlienEnemyState[];
  activeWaypoint: [number, number, number] | null;
  touchMove: { x: number; z: number };
  touchJump: boolean;
  touchSprint: boolean;
  stunTriggerSeq: number;
  cameraZoom?: number;
  onCameraZoomChange?: (zoom: number) => void;
  isCompact?: boolean;
  dustStorm?: import("@moon-paati/game-core").LunarDustStormLevel;
  meteorShowerActive?: boolean;
  alignedTowerIds?: string[];
  triangulatedSignalIds?: string[];
  facilityLevels?: Record<string, number>;
  solvedChamberIds?: string[];
  pacifiedTerritoryIds?: string[];
  bossStage?: 1 | 2 | 3;
  bossDefeated?: boolean;
  scannedTrackIds?: string[];
  neutralizedPatrolIds?: string[];
  revealedCamoIds?: string[];
  reinforcedDefenseIds?: string[];
  rescuedResearcherIds?: string[];
  invasionActive?: boolean;
  investigatedNestIds?: string[];
  decodedGlyphIds?: string[];
  collectedTechIds?: string[];
  enemyAwareness?: import("@moon-paati/game-core").EnemyAwarenessLevel;
  triggeredHazardIds?: string[];
  clearedZeroGIds?: string[];
  defenceCompleted?: boolean;
  legendaryBossDefeated?: boolean;
  capturedSpecimenIds?: string[];
  completedO2MissionIds?: string[];
  ecosystemState?: import("@moon-paati/game-core").EcosystemBalanceState;
  completedTrainingCount?: number;
  loshStage?: number;
  discoveredClueCount?: number;
  recoveredAstronautIds?: string[];
  multiRegionCompletedCount?: number;
  expeditionComplete?: boolean;
  legendaryCount?: number;
  postCampaignCount?: number;
  activeSpeakerId?: "rex" | "mitu" | "gautham" | "losh" | "npc" | null;
  lipSyncActive?: boolean;
  exertionLevel?: import("@moon-paati/game-core").ExertionLevel;
  activeBroadcastId?: string | null;
  activeCompanionId?: string;
  lastAlienAudioId?: string | null;
  activeGroundVehicleId?: string;
  hoverAltitudeM?: number;
  droneDeployed?: boolean;
  personalInFlight?: boolean;
  hullIntegrityPct?: number;
  flightStageIndex?: number;
  paintHex?: string;
  underglowHex?: string;
  hqExpandedCount?: number;
  labUpgradeCount?: number;
  quartersThemeHex?: string;
  assembledCount?: number;
  extractorActiveCount?: number;
  unlockedTechCount?: number;
  completedExperimentCount?: number;
  suitTrimHex?: string;
  habitatCount?: number;
  oxygenDistributionActive?: boolean;
  batteryKwh?: number;
  harvestedFoodUnits?: number;
  engineUpgradeCount?: number;
  securityActiveCount?: number;
  curatedExhibitCount?: number;
  unlockedMilestoneCount?: number;
  expeditionCount?: number;
  bossEngagedCount?: number;
  scienceEventCount?: number;
  roverRacesRecorded?: number;
  photoCount?: number;
  pinnedEvidenceCount?: number;
  coopBuildStagesTotal?: number;
  speedrunClearedCount?: number;
  profileEmblemHex?: string;
  unlockedBadgeCount?: number;
  seasonalReplayedCount?: number;
  solvedPuzzleCount?: number;
  spectatorActive?: boolean;
  weatherId?: "clear" | "monsoon-rain" | "lunar-dust" | "polar-mist";
  rainWetness?: number;
  fogEnabled?: boolean;
  iblIntensity?: number;
  daylightPhaseId?: "dawn" | "noon" | "golden-hour" | "night";
  suspensionProfileId?: "moon-rock-crawler" | "chennai-urban" | "polar-soft-damp";
  footprintsEnabled?: boolean;
  waterRippleCount?: number;
  windPresetId?: "calm" | "coastal-breeze" | "monsoon-gust";
  fracturedPropCount?: number;
  lastImpulseMeters?: number;
  visorCoatingId?: "gold-iri-shield" | "clear-quartz" | "polar-polarized";
  suitIntegrityPct?: number;
  activeHoloScreen?: "research-telemetry" | "bharat-36-map" | "mission-ops-feed";
  holoStoryClueCount?: number;
  masteryRank36?: number;
  alienTechCount36?: number;
  decodedArchiveCount?: number;
  legendaryCraftStage?: number;
  survivalModeActive?: boolean;
  permadeathOptIn?: boolean;
  activeQuarterlyCount?: number;
  catalogedAlienCount?: number;
  curatedHallCount?: number;
  interplanetaryCount?: number;
  universeSectorCount?: number;
  hostingEnv?: "development" | "testing" | "production";
  bundleCacheGeneration?: number;
  ciGatesPassedCount?: number;
  restoreDrillVerified?: boolean;
  onAliensUpdate: (aliens: AlienEnemyState[]) => void;
  onPlayerDamage: (amount: number) => void;
  onNearTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPlayerMoveSync: (pos: Vector3Tuple, rotY: number, anim: AnimationState) => void;
  onEnemyDefeated?: (alien: AlienEnemyState) => void;
  onCombatHit?: (damage: number, crit: boolean) => void;
  onStarGatePassed?: (gateId: number, totalPassed: number) => void;
  activeVehicle?: "none" | "bike" | "car" | "scooter" | "drone";
  botMode?: "patrol" | "follow";
  astronautSpeedMult?: number;
  botSpeedMult?: number;
  floatAltitude?: number;
  activePet?: OwnedPet | null;
  homeStyleId?: string;
  wallColor?: string;
  furniture?: PlacedFurniture[];
  expeditions?: ExpeditionSiteDef[];
  openedChestIds?: string[];
  paintingUrl?: string | null;
  playerEmote?: string | null;
  quality?: QualityTier;
  timeMode?: TimeOfDayMode;
  weather?: WeatherMode;
  vehicleStyle?: VehicleStyle;
  bikeUnlocked?: boolean;
  carUnlocked?: boolean;
  collectedNodeIds?: string[];
  collectedCoinIds?: string[];
  onCoinCollected?: (coinId: string) => void;
  teleportTarget?: { pos: [number, number, number]; seq: number } | null;
  activeChallengePos?: [number, number, number] | null;
  builtBaseModules?: Record<string, number>;
}

const STAR_GATES: Array<{ id: number; pos: [number, number, number]; color: string }> = [
  { id: 1, pos: [8, 2.35, -2], color: "#FFD400" },
  { id: 2, pos: [-16, 2.35, 14], color: "#38BDF8" },
  { id: 3, pos: [16, 2.35, 14], color: "#22C55E" },
  { id: 4, pos: [0, 2.35, -18], color: "#F472B6" },
];

function ZeroGImpactBurst({
  position,
  dmg,
  crit,
}: {
  position: [number, number, number];
  dmg: number;
  crit: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const ageRef = useRef(0);
  const droplets = useRef(
    Array.from({ length: 10 }, (_, i) => {
      const ang = (i / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const spd = 0.5 + Math.random() * 0.9;
      return {
        vx: Math.cos(ang) * spd,
        vy: 0.35 + Math.random() * 0.75, // drifts UP in zero-gravity!
        vz: Math.sin(ang) * spd,
        size: crit ? 0.08 + Math.random() * 0.07 : 0.06 + Math.random() * 0.05,
        phase: Math.random() * Math.PI * 2,
      };
    })
  );

  useFrame((_, delta) => {
    ageRef.current += delta;
    if (!groupRef.current) return;
    const t = ageRef.current;
    groupRef.current.children.forEach((child, idx) => {
      const d = droplets.current[idx];
      if (!d) return;
      // Zero-gravity floating drift + gentle sinusoidal suspension (never falls down)
      child.position.set(
        d.vx * t * (1 - Math.min(t * 0.35, 0.55)) + Math.sin(t * 2.5 + d.phase) * 0.08,
        d.vy * t + Math.cos(t * 2.2 + d.phase) * 0.1,
        d.vz * t * (1 - Math.min(t * 0.35, 0.55)) + Math.sin(t * 1.9 + d.phase) * 0.08
      );
      const shrink = Math.max(0.01, 1 - t / 2.2);
      child.scale.setScalar(shrink);
    });
  });

  return (
    <group position={position}>
      <group ref={groupRef}>
        {droplets.current.map((d, i) => (
          <mesh key={i}>
            <sphereGeometry args={[d.size, 10, 10]} />
            <meshStandardMaterial
              color={i % 3 === 0 ? "#991B1B" : "#DC2626"}
              emissive="#7F1D1D"
              emissiveIntensity={0.9}
              roughness={0.18}
              metalness={0.15}
              transparent
              opacity={0.92}
            />
          </mesh>
        ))}
      </group>
      <Html position={[0, 0.9, 0]} center zIndexRange={[10, 0]}>
        <div
          className={`font-display font-bold text-sm drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)] whitespace-nowrap pointer-events-none ${crit ? "text-[#FFD400] scale-125" : "text-[#EF4444]"
            }`}
        >
          -{dmg} {crit ? "CRIT!" : ""}
        </div>
      </Html>
    </group>
  );
}

function FlyingPlasmaBolt({
  origin,
  dir,
}: {
  origin: [number, number, number];
  dir: [number, number];
}) {
  const ref = useRef<THREE.Mesh>(null);
  const ageRef = useRef(0);
  useFrame((_, delta) => {
    ageRef.current += delta;
    if (!ref.current) return;
    ref.current.position.set(
      origin[0] + dir[0] * ageRef.current * 28,
      origin[1],
      origin[2] + dir[1] * ageRef.current * 28
    );
  });
  return (
    <mesh ref={ref} position={origin} rotation={[Math.PI / 2, 0, -Math.atan2(dir[0], dir[1])]}>
      <capsuleGeometry args={[0.09, 0.9, 6, 8]} />
      <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={3.5} />
    </mesh>
  );
}

const _inputVec = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _camOffset = new THREE.Vector3();
const _desiredCamPos = new THREE.Vector3();

function LunarSettlementSceneInner({
  customization,
  displayName,
  remotePlayers,
  worldState,
  aliens,
  activeWaypoint,
  touchMove,
  touchJump,
  touchSprint,
  stunTriggerSeq,
  cameraZoom = 7.6,
  onCameraZoomChange,
  isCompact = false,
  dustStorm = "clear",
  meteorShowerActive = false,
  alignedTowerIds = [],
  triangulatedSignalIds = [],
  facilityLevels,
  solvedChamberIds = [],
  pacifiedTerritoryIds = [],
  bossStage = 1,
  bossDefeated = false,
  scannedTrackIds = [],
  neutralizedPatrolIds = [],
  revealedCamoIds = [],
  reinforcedDefenseIds = [],
  rescuedResearcherIds = [],
  invasionActive = false,
  investigatedNestIds = [],
  decodedGlyphIds = [],
  collectedTechIds = [],
  enemyAwareness = "Unaware",
  triggeredHazardIds = [],
  clearedZeroGIds = [],
  defenceCompleted = false,
  legendaryBossDefeated = false,
  capturedSpecimenIds = [],
  completedO2MissionIds = [],
  ecosystemState = "Balanced",
  completedTrainingCount = 0,
  loshStage = 1,
  discoveredClueCount = 0,
  recoveredAstronautIds = [],
  multiRegionCompletedCount = 0,
  expeditionComplete = false,
  legendaryCount = 0,
  postCampaignCount = 0,
  activeSpeakerId = null,
  lipSyncActive = true,
  exertionLevel = "Resting",
  activeBroadcastId = null,
  activeCompanionId = "comp_mitu",
  lastAlienAudioId = null,
  activeGroundVehicleId = "veh_sedan",
  hoverAltitudeM = 2.0,
  droneDeployed = false,
  personalInFlight = false,
  hullIntegrityPct = 78,
  flightStageIndex = 0,
  paintHex = "#38bdf8",
  underglowHex = "#22d3ee",
  hqExpandedCount = 1,
  labUpgradeCount = 0,
  quartersThemeHex = "#F59E0B",
  assembledCount = 0,
  extractorActiveCount = 1,
  unlockedTechCount = 0,
  completedExperimentCount = 0,
  suitTrimHex = "#F59E0B",
  habitatCount = 1,
  oxygenDistributionActive = true,
  batteryKwh = 120,
  harvestedFoodUnits = 4,
  engineUpgradeCount = 0,
  securityActiveCount = 1,
  curatedExhibitCount = 1,
  unlockedMilestoneCount = 1,
  expeditionCount = 0,
  bossEngagedCount = 0,
  scienceEventCount = 0,
  roverRacesRecorded = 0,
  photoCount = 1,
  pinnedEvidenceCount = 1,
  coopBuildStagesTotal = 1,
  speedrunClearedCount = 0,
  profileEmblemHex = "#F59E0B",
  unlockedBadgeCount = 1,
  seasonalReplayedCount = 0,
  solvedPuzzleCount = 0,
  spectatorActive = false,
  weatherId = "clear",
  rainWetness = 0.25,
  fogEnabled = true,
  iblIntensity = 0.85,
  daylightPhaseId = "noon",
  suspensionProfileId = "moon-rock-crawler",
  footprintsEnabled = true,
  waterRippleCount = 1,
  windPresetId = "coastal-breeze",
  fracturedPropCount = 0,
  lastImpulseMeters = 0,
  visorCoatingId = "gold-iri-shield",
  suitIntegrityPct = 86,
  activeHoloScreen = "research-telemetry",
  holoStoryClueCount = 0,
  masteryRank36 = 1,
  alienTechCount36 = 0,
  decodedArchiveCount = 0,
  legendaryCraftStage = 0,
  survivalModeActive = false,
  permadeathOptIn = false,
  activeQuarterlyCount = 1,
  catalogedAlienCount = 0,
  curatedHallCount = 1,
  interplanetaryCount = 0,
  universeSectorCount = 2,
  hostingEnv = "production",
  bundleCacheGeneration = 1,
  ciGatesPassedCount = 2,
  restoreDrillVerified = false,
  onAliensUpdate,
  onPlayerDamage,
  onNearTargetChange,
  onInteract,
  onPlayerMoveSync,
  onEnemyDefeated,
  onCombatHit,
  onStarGatePassed,
  activeVehicle = "none",
  botMode = "patrol",
  astronautSpeedMult = 1.0,
  botSpeedMult = 1.0,
  floatAltitude = 0,
  activePet = null,
  homeStyleId = "pod",
  wallColor = "#E2E8F0",
  furniture = [],
  expeditions = [],
  openedChestIds = [],
  paintingUrl = null,
  playerEmote = null,
  quality = "high",
  timeMode = "auto",
  weather = "aurora",
  vehicleStyle = { underglow: "#38BDF8", boostTier: 1 },
  bikeUnlocked = false,
  carUnlocked = false,
  collectedNodeIds = [],
  collectedCoinIds = [],
  onCoinCollected,
  teleportTarget = null,
  activeChallengePos = null,
  builtBaseModules = {},
}: LunarSettlementSceneProps) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const posRef = useRef(new THREE.Vector3(0, 0, 2));
  const [outerSectorPos, setOuterSectorPos] = useState<[number, number, number]>([0, 0, 2]);
  const lastTeleportSeqRef = useRef<number>(0);

  useEffect(() => {
    if (!teleportTarget || teleportTarget.seq === lastTeleportSeqRef.current) return;
    lastTeleportSeqRef.current = teleportTarget.seq;
    const [tx, ty, tz] = teleportTarget.pos;
    posRef.current.set(tx, ty, tz);
    velYRef.current = 0;
    camera.position.set(tx, ty + 6, tz + 12);
    camera.lookAt(tx, ty + 1.5, tz);
    setOuterSectorPos([tx, ty, tz]);
    onPlayerMoveSync({ x: tx, y: ty, z: tz }, rotYRef.current, "idle");
  }, [teleportTarget, camera, onPlayerMoveSync]);
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const animRef = useRef<AnimationState>("idle");
  const cameraYaw = useRef(0);
  const cameraPitch = useRef(0.24);
  const targetCamRadius = useRef(cameraZoom);
  const currentCamRadius = useRef(cameraZoom);
  const pinchStartDist = useRef<number | null>(null);
  const pinchStartRadius = useRef(cameraZoom);
  const isDragging = useRef(false);
  const lastMouseX = useRef(0);
  const lastMouseY = useRef(0);
  const syncTimer = useRef(0);
  const lastSyncedPosRef = useRef({ x: 0, y: 0, z: 2 });
  const lastSyncedRotRef = useRef(Math.PI);
  const lastSyncedAnimRef = useRef<AnimationState>("idle");
  const aiTimer = useRef(0);
  const lastHurtAt = useRef(0);
  const nearTargetRef = useRef<InteractableTarget | null>(null);
  const aliensRef = useRef(aliens);
  aliensRef.current = aliens;
  const collectedNodesRef = useRef<Set<string>>(new Set());
  collectedNodesRef.current = new Set(collectedNodeIds);
  const collectedCoinsRef = useRef<Set<string>>(new Set());
  collectedCoinsRef.current = new Set(collectedCoinIds);
  const localGrabbedCoinsRef = useRef<Set<string>>(new Set());
  const [propsReady, setPropsReady] = useState(false);

  const kabirCustomization = useMemo(
    () => ({ ...customization, visorTint: "#22C55E" }),
    [customization]
  );
  const meeraCustomization = useMemo(
    () => ({ ...customization, visorTint: "#F59E0B" }),
    [customization]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setPropsReady(true), 750);
    return () => window.clearTimeout(timer);
  }, []);

  const playerWrapperRef = useRef<THREE.Group>(null);
  const inKitchenRef = useRef(false);
  const [isPlayerFloating, setIsPlayerFloating] = useState(true);
  const shakeRef = useRef(0);
  const passedGatesRef = useRef<Set<number>>(new Set());
  const boostUntilRef = useRef(0);
  const dragStartRef = useRef<{ x: number; t: number } | null>(null);
  const [animState, setAnimState] = useState<AnimationState>("idle");
  const [bolts, setBolts] = useState<
    Array<{ id: number; origin: [number, number, number]; dir: [number, number] }>
  >([]);
  const [isFiring, setIsFiring] = useState(false);
  const [hitFx, setHitFx] = useState<
    Array<{ id: number; pos: [number, number, number]; dmg: number; crit: boolean }>
  >([]);

  const fireStunBlaster = React.useCallback(() => {
    const dirX = Math.sin(rotYRef.current);
    const dirZ = Math.cos(rotYRef.current);
    const boltId = Date.now() + Math.random();
    shakeRef.current = 0.28;
    setIsFiring(true);
    setBolts((prev) => [
      ...prev,
      {
        id: boltId,
        origin: [posRef.current.x + dirX * 1.1, posRef.current.y + 1.25, posRef.current.z + dirZ * 1.1],
        dir: [dirX, dirZ],
      },
    ]);
    setTimeout(() => {
      setBolts((prev) => prev.filter((b) => b.id !== boltId));
    }, 340);
    setTimeout(() => setIsFiring(false), 160);

    const now = Date.now();
    let hitAny = false;
    const newFx: Array<{ id: number; pos: [number, number, number]; dmg: number; crit: boolean }> = [];
    const nextAliens = aliensRef.current.map((a) => {
      if (a.defeatedUntil > now) return a;
      const dx = a.position.x - posRef.current.x;
      const dz = a.position.z - posRef.current.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= 12.5) {
        hitAny = true;
        const crit = dist < 5.5 || Math.random() > 0.6;
        const dmg = crit ? 40 : 25;
        const nextHp = Math.max(0, a.hp - dmg);
        const knockX = a.position.x + (dx / Math.max(dist, 0.1)) * 1.9;
        const knockZ = a.position.z + (dz / Math.max(dist, 0.1)) * 1.9;
        newFx.push({
          id: now + Math.random(),
          pos: [a.position.x, a.position.y + 1.15, a.position.z],
          dmg,
          crit,
        });
        onCombatHit?.(dmg, crit);
        const updated: AlienEnemyState = {
          ...a,
          hp: nextHp,
          position: { ...a.position, x: knockX, z: knockZ },
          stunnedUntil: now + 2200,
          defeatedUntil: nextHp === 0 ? now + 18000 : 0,
          discovered: true,
        };
        if (nextHp === 0) {
          onEnemyDefeated?.(updated);
        }
        return updated;
      }
      return a;
    });

    if (hitAny) {
      shakeRef.current = 0.48;
      onAliensUpdate(nextAliens);
      setHitFx((prev) => [...prev, ...newFx]);
      setTimeout(() => {
        setHitFx((prev) => prev.filter((fx) => !newFx.some((n) => n.id === fx.id)));
      }, 2200);
    }
  }, [onAliensUpdate, onEnemyDefeated, onCombatHit]);

  const [surfaceTex, setSurfaceTex] = useState<THREE.Texture | null>(null);
  const [normalTex, setNormalTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    targetCamRadius.current = THREE.MathUtils.clamp(cameraZoom, 4.0, 28.0);
  }, [cameraZoom]);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath("/images/user_moon_surface.jpg"), (tex) => {
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.MirroredRepeatWrapping;
      tex.repeat.set(8, 8);
      tex.anisotropy = 2;
      tex.colorSpace = THREE.SRGBColorSpace;
      setSurfaceTex(tex);
    });
    loader.load(getAssetPath("/images/user_moon_normal.jpg"), (tex) => {
      tex.wrapS = THREE.MirroredRepeatWrapping;
      tex.wrapT = THREE.MirroredRepeatWrapping;
      tex.repeat.set(14, 14);
      tex.anisotropy = 2;
      setNormalTex(tex);
    });
  }, []);

  useEffect(() => {
    if (stunTriggerSeq > 0) {
      fireStunBlaster();
    }
  }, [stunTriggerSeq, fireStunBlaster]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      keys.current[k] = true;
      if (k === "e" && nearTargetRef.current) {
        onInteract(nearTargetRef.current);
      }
      if (k === "f") {
        fireStunBlaster();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.tagName === "CANVAS") {
        if (e.button === 0) {
          isDragging.current = true;
          lastMouseX.current = e.clientX;
          lastMouseY.current = e.clientY;
          dragStartRef.current = { x: e.clientX, t: Date.now() };
        }
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouseX.current;
      const dy = e.clientY - lastMouseY.current;
      lastMouseX.current = e.clientX;
      lastMouseY.current = e.clientY;
      cameraYaw.current -= dx * 0.007;
      cameraPitch.current = THREE.MathUtils.clamp(cameraPitch.current + dy * 0.0055, -0.28, 1.05);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (isDragging.current && dragStartRef.current) {
        const moved = Math.abs(e.clientX - dragStartRef.current.x);
        const dtMs = Date.now() - dragStartRef.current.t;
        if (moved < 6 && dtMs < 260) {
          fireStunBlaster();
        }
      }
      isDragging.current = false;
      dragStartRef.current = null;
    };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
      e.preventDefault();
      const next = THREE.MathUtils.clamp(targetCamRadius.current + e.deltaY * 0.012, 4.0, 28.0);
      targetCamRadius.current = next;
      onCameraZoomChange?.(next);
    };
    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        pinchStartDist.current = Math.hypot(dx, dy);
        pinchStartRadius.current = targetCamRadius.current;
        isDragging.current = false;
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchStartDist.current) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const curDist = Math.hypot(dx, dy);
        if (curDist > 10) {
          const next = THREE.MathUtils.clamp(
            pinchStartRadius.current * (pinchStartDist.current / curDist),
            4.0,
            28.0
          );
          targetCamRadius.current = next;
          onCameraZoomChange?.(next);
        }
      }
    };
    const onTouchEnd = () => {
      pinchStartDist.current = null;
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [onInteract, onCameraZoomChange]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;

    let moveX = touchMove.x;
    let moveZ = touchMove.z;
    if (k["w"] || k["arrowup"]) moveZ -= 1;
    if (k["s"] || k["arrowdown"]) moveZ += 1;
    if (k["a"] || k["arrowleft"]) moveX -= 1;
    if (k["d"] || k["arrowright"]) moveX += 1;

    const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;
    const isSprinting = Boolean(k["shift"]) || touchSprint;
    const isBoosted = Date.now() < boostUntilRef.current;
    const baseSpeed =
      activeVehicle === "drone"
        ? 42.0
        : activeVehicle === "bike"
          ? 38.0
          : activeVehicle === "scooter"
            ? 34.0
            : activeVehicle === "car"
              ? 30.0
              : isSprinting
                ? 15.0
                : 8.5;
    const tuneMult =
      activeVehicle !== "none"
        ? 1 + (vehicleStyle.boostTier - 1) * 0.15
        : 1.0;
    const speed = (isBoosted ? baseSpeed * 1.4 : baseSpeed) * tuneMult * Math.max(0.5, Math.min(5.0, astronautSpeedMult));

    if (isMoving) {
      _inputVec.set(moveX, 0, moveZ).normalize();
      _inputVec.applyAxisAngle(_upAxis, cameraYaw.current);
      // True 100 km × 100 km seamless lunar wrap at ±50,000m (core settlement stays at origin / S55)
      const wrapCoord = (v: number) => ((((v + 50_000) % 100_000) + 100_000) % 100_000) - 50_000;
      posRef.current.x = wrapCoord(posRef.current.x + _inputVec.x * speed * dt);
      posRef.current.z = wrapCoord(posRef.current.z + _inputVec.z * speed * dt);
      rotYRef.current = Math.atan2(_inputVec.x, _inputVec.z);

      // Push astronaut cleanly around solid building colliders ONLY when near ground level
      if (floatAltitude <= 2.5) {
        for (const [ox, oz, rad] of SOLID_OBSTACLES) {
          const dx = posRef.current.x - ox;
          const dz = posRef.current.z - oz;
          const d = Math.hypot(dx, dz);
          if (d > 0.001 && d < rad) {
            posRef.current.x = ox + (dx / d) * rad;
            posRef.current.z = oz + (dz / d) * rad;
          }
        }
      }
    }

    // Keep astronaut & vehicles smoothly above sculpted lunar terrain, Mars Diorama [295, 285] & Stone Monument [-340, 0]
    const baseTerrainY = terrainHeight(posRef.current.x, posRef.current.z);
    const marsDist = Math.hypot(posRef.current.x - 295, posRef.current.z - 285);
    const marsFloor =
      marsDist < 24
        ? 4.0
        : marsDist < 31
          ? 4.0 * (1 - (marsDist - 24) / 7.0)
          : 0;
    const cemDist = Math.hypot(posRef.current.x + 340, posRef.current.z);
    const cemFloor =
      cemDist < 24
        ? 2.15
        : cemDist < 30
          ? 2.15 * (1 - (cemDist - 24) / 6.0)
          : 0;
    const floorY = Math.max(baseTerrainY, marsFloor, cemFloor) + Math.max(0, Math.min(120, floatAltitude));

    // Reactive walking-vs-floating toggle with doorway hysteresis (walking ONLY inside Paati's Kitchen when on ground!)
    const kitchenDist = Math.hypot(posRef.current.x, posRef.current.z + 7);
    if (floatAltitude > 0.5) {
      if (inKitchenRef.current) {
        inKitchenRef.current = false;
        setIsPlayerFloating(true);
      }
    } else if (!inKitchenRef.current && kitchenDist < 7.0) {
      inKitchenRef.current = true;
      setIsPlayerFloating(false);
    } else if (inKitchenRef.current && kitchenDist > 7.7) {
      inKitchenRef.current = false;
      setIsPlayerFloating(true);
    }

    // UNIFIED PHASE 13W LUNAR LOW-G (1.62 m/s² ratio) & CONTROLLED ANTI-GRAVITY DRONE
    if (activeVehicle === "drone") {
      const flightFloor = floorY + 2.4;
      const thrust = k[" "] || touchJump ? 1.0 : isSprinting ? -0.9 : 0;
      const dronePhys = stepVerticalPhysics({
        state: {
          y: posRef.current.y,
          vy: velYRef.current,
          grounded: false,
          airTime: 0,
          energy: 100,
        },
        env: "moon",
        floorY: flightFloor,
        ceilingY: 28.0,
        dt,
        thrustInput: thrust,
        antiGravityActive: true,
      });
      posRef.current.y = dronePhys.next.y;
      velYRef.current = dronePhys.next.vy;
    } else if ((k[" "] || touchJump) || velYRef.current > 0 || posRef.current.y > floorY + 0.32) {
      const lunarPhys = stepVerticalPhysics({
        state: {
          y: posRef.current.y,
          vy: velYRef.current,
          grounded: posRef.current.y <= floorY + 0.14 && velYRef.current <= 0,
          airTime: 0,
          energy: 100,
        },
        env: "moon",
        floorY,
        dt,
        jumpPressed: Boolean(k[" "] || touchJump),
      });
      posRef.current.y = lunarPhys.next.y;
      velYRef.current = lunarPhys.next.vy;
    } else {
      // Smoothly glide to terrain + requested floatAltitude without snapping or sinking
      velYRef.current = 0;
      const climbLerp = floatAltitude > 0.2 ? 6.5 : 12;
      posRef.current.y += (floorY - posRef.current.y) * (1 - Math.exp(-climbLerp * dt));
      if (posRef.current.y < floorY && floatAltitude <= 0.2) posRef.current.y = floorY;
    }

    const nextAnim: AnimationState =
      posRef.current.y > floorY + 0.12 ? "jump" : isMoving ? (isSprinting ? "run" : "walk") : "idle";
    if (nextAnim !== animRef.current) {
      animRef.current = nextAnim;
      setAnimState(nextAnim);
    }

    if (playerWrapperRef.current) {
      playerWrapperRef.current.position.copy(posRef.current);
      playerWrapperRef.current.rotation.y = rotYRef.current;
    }

    // Smooth luxury camera zoom damping (zero jitter on mouse wheel, pinch, or HUD buttons)
    currentCamRadius.current += (targetCamRadius.current - currentCamRadius.current) * (1 - Math.exp(-9 * dt));
    const camRadius = currentCamRadius.current;
    const horizDist = Math.cos(cameraPitch.current) * camRadius;
    _camOffset.set(
      Math.sin(cameraYaw.current) * horizDist,
      Math.sin(cameraPitch.current) * camRadius + 1.55 + Math.max(0, (camRadius - 7.6) * 0.12),
      Math.cos(cameraYaw.current) * horizDist
    );
    _desiredCamPos.copy(posRef.current).add(_camOffset);
    _desiredCamPos.y = Math.max(0.95, _desiredCamPos.y);
    if (shakeRef.current > 0.01) {
      _desiredCamPos.x += (Math.random() - 0.5) * shakeRef.current;
      _desiredCamPos.y += (Math.random() - 0.5) * shakeRef.current * 0.7;
      shakeRef.current *= 0.84;
    }
    camera.position.lerp(_desiredCamPos, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.55, posRef.current.z);

    // Auto-collect Moon Coins within 2.4m (immediately disappears from scene!)
    if (onCoinCollected) {
      for (const coin of WORLD_COINS) {
        if (collectedCoinsRef.current.has(coin.id) || localGrabbedCoinsRef.current.has(coin.id)) continue;
        if (Math.hypot(posRef.current.x - coin.position[0], posRef.current.z - coin.position[2]) < 2.4) {
          localGrabbedCoinsRef.current.add(coin.id);
          onCoinCollected(coin.id);
        }
      }
    }

    // Proximity check (skip already-collected ingredient nodes; shops have a wider 7.8m zone)
    let closest: InteractableTarget | null = null;
    let minScore = 999;
    for (const target of WORLD_INTERACTABLES) {
      if (target.kind === "ingredient" && collectedNodesRef.current.has(target.id)) continue;
      const d = Math.hypot(posRef.current.x - target.position[0], posRef.current.z - target.position[2]);
      const maxRange = target.kind === "shop" ? 7.8 : target.position[1] > 1.5 ? 4.2 : 3.2;
      if (d < maxRange && d < minScore) {
        minScore = d;
        closest = target;
      }
    }
    if (closest?.id !== nearTargetRef.current?.id) {
      nearTargetRef.current = closest;
      onNearTargetChange(floatAltitude > 2.5 ? null : closest);
    }

    // Throttled Alien AI update (~2.2Hz, only emitting React state when a nearby alien changes)
    aiTimer.current += dt;
    if (aiTimer.current >= 0.45) {
      const stepDt = aiTimer.current;
      aiTimer.current = 0;
      const now = Date.now();
      let changed = false;

      const updatedAliens = aliensRef.current.map((a) => {
        if (a.defeatedUntil > 0 && a.defeatedUntil <= now) {
          changed = true;
          return { ...a, hp: a.maxHp, defeatedUntil: 0, position: { ...a.homePosition } };
        }
        if (a.defeatedUntil > now || a.stunnedUntil > now) return a;

        const dx = posRef.current.x - a.position.x;
        const dz = posRef.current.z - a.position.z;
        const dist = Math.hypot(dx, dz);

        if (dist <= a.detectRange) {
          changed = true;
          if (dist <= a.attackRange && now - lastHurtAt.current > 1400) {
            lastHurtAt.current = now;
            if (floatAltitude <= 2.5) onPlayerDamage(a.damage);
          }
          const nx = dist > 0.1 ? a.position.x + (dx / dist) * a.speed * stepDt : a.position.x;
          const nz = dist > 0.1 ? a.position.z + (dz / dist) * a.speed * stepDt : a.position.z;
          return {
            ...a,
            discovered: true,
            rotationY: Math.atan2(dx, dz),
            position: { ...a.position, x: nx, z: nz },
          };
        }

        // Gentle patrol around home only when within 45m of the player
        if (dist <= 45) {
          const t = now * 0.001;
          const px = a.homePosition.x + Math.sin(t + a.homePosition.z) * 1.6;
          const pz = a.homePosition.z + Math.cos(t + a.homePosition.x) * 1.6;
          if (Math.hypot(px - a.position.x, pz - a.position.z) > 0.35) {
            changed = true;
            return {
              ...a,
              position: { ...a.position, x: px, z: pz },
              rotationY: Math.atan2(px - a.position.x, pz - a.position.z),
            };
          }
        }
        return a;
      });

      if (changed) {
        onAliensUpdate(updatedAliens);
      }
    }

    // Check Zero-G Star Gate Rings
    for (const gate of STAR_GATES) {
      if (passedGatesRef.current.has(gate.id)) continue;
      if (Math.hypot(posRef.current.x - gate.pos[0], posRef.current.z - gate.pos[2]) < 2.6) {
        passedGatesRef.current.add(gate.id);
        boostUntilRef.current = Date.now() + 4500;
        onStarGatePassed?.(gate.id, passedGatesRef.current.size);
      }
    }

    // Throttled transform sync (~5.5Hz, skipped when idle so React doesn't re-render)
    syncTimer.current += dt;
    if (syncTimer.current >= 0.18) {
      syncTimer.current = 0;
      const moved =
        Math.abs(posRef.current.x - lastSyncedPosRef.current.x) > 0.12 ||
        Math.abs(posRef.current.z - lastSyncedPosRef.current.z) > 0.12 ||
        Math.abs(posRef.current.y - lastSyncedPosRef.current.y) > 0.12;
      const turned = Math.abs(rotYRef.current - lastSyncedRotRef.current) > 0.06;
      const animChanged = animRef.current !== lastSyncedAnimRef.current;
      if (moved || turned || animChanged) {
        lastSyncedPosRef.current = { x: posRef.current.x, y: posRef.current.y, z: posRef.current.z };
        lastSyncedRotRef.current = rotYRef.current;
        lastSyncedAnimRef.current = animRef.current;
        onPlayerMoveSync(
          { x: posRef.current.x, y: posRef.current.y, z: posRef.current.z },
          rotYRef.current,
          animRef.current
        );
        if (
          Math.abs(posRef.current.x - outerSectorPos[0]) > 90 ||
          Math.abs(posRef.current.z - outerSectorPos[2]) > 90
        ) {
          setOuterSectorPos([posRef.current.x, posRef.current.y, posRef.current.z]);
        }
      }
    }
  });

  return (
    <>
      <DynamicAtmosphere timeMode={timeMode} weather={weather} quality={quality} />
      <Phase13ZIbl intensity={0.55} exposure={1.0} />
      <Phase13ZDiagnostics sceneName="moon_settlement" />
      <Phase13ZBiomeTerrain isLunar size={960} position={[0, -0.08, 0]} presetId="lunar_daylight" />
      <Phase13ZAmbientVfx mode="lunar_dust" radius={95} height={12} color="#cbd5e1" />
      <Phase13ZHologramConsole position={[8.5, 0, -4.5]} rotationY={-0.75} color="#38bdf8" scale={0.85} />

      {/* Full 360° Real 3D Space Starfield (from need-some-space.zip) */}
      <NeedSomeSpace3D compact={isCompact} />

      {/* Monumental 3D Spiral Milky Way Galaxy (from our-milky-way-galaxy.zip) */}
      <MilkyWayGalaxy3D
        compact={isCompact}
        position={[-28, 92, -165]}
        rotation={[1.08, 0.28, -0.42]}
        scale={2.1}
        pointSize={2.45}
      />

      {/* Colossal Neon Orbital Megacity Skyline Backdrop (inspired by concept art) */}
      <OrbitalMegacityBackdrop3D quality={quality} />

      {/* Autonomous Flying Taxi Traffic & Elevated Glowing Lunar Metro Express */}
      <CityTrafficAndMetro3D isCompact={isCompact} />
      <PromotedSketchfabCluster zone="moon" position={[0, 0, 0]} offset={0} limit={8} scale={1.0} />
      <PromotedSketchfabCluster zone="moon" position={[48, 0, -32]} offset={8} limit={8} scale={1.05} />
      <PromotedSketchfabCluster zone="moon" position={[-48, 0, -36]} offset={16} limit={7} scale={0.95} />
      <Phase13YAssetCluster environment="moon" zoneId="lunar_central" maxItems={18} />
      <Phase13YAssetCluster environment="moon" zoneId="lunar_north" position={[0, 0, -90]} maxItems={16} />
      <Phase13YAssetCluster environment="moon" zoneId="lunar_east" position={[95, 0, -10]} maxItems={16} />
      <Phase13YAssetCluster environment="moon" zoneId="lunar_west" position={[-95, 0, -10]} maxItems={16} />
      <Phase13YAssetCluster environment="moon" zoneId="lunar_south" position={[0, 0, 95]} maxItems={16} />

      {/* Floating 3D Earth suspended alone far out in deep space (from earth_8k.glb -> 1.47 MB user_earth.glb) */}
      <FloatingEarth3D offset={[175, 118, -320]} scale={26} />

      {/* Blender-Exported Lunar Lander Shuttle & Indian Flag (Images 1 & 2) */}
      <group position={[-10, 0, -11]} rotation={[0, 0.5, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="lander.glb" />
        </Suspense>
      </group>
      <group position={[11, 0, -10]} rotation={[0, -0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="indian_flag.glb" />
        </Suspense>
      </group>

      {/* 3D Lunar Shop Promenade (MoonBrew, OrbitTech, LunarPharma, LunarMart) */}
      <LunarShops3D />

      {/* Phases 026–030: Lunar Biomes, Deep Caves, Giant Craters, Abandoned Stations & Buried Alien Structures */}
      <MoonExpansionBatch6_3D />
      {/* Phases 031–035: Lunar Lava Tubes, Dust Storms, O2 Refill Stations & Radiation Zones */}
      <MoonExpansionBatch7_3D dustStorm={dustStorm} />
      {/* Phases 036–040: Lunar Rover, Mining Rigs, Rare Crystals, Water Ice & Meteor Showers */}
      <MoonExpansionBatch8_3D meteorShowerActive={meteorShowerActive} />
      {/* Phases 041–045: Lunar Observatory, Labs, Abandoned Wrecks, Alien Signals & Comm Towers */}
      <MoonExpansionBatch9_3D
        alignedTowerIds={alignedTowerIds}
        triangulatedSignalIds={triangulatedSignalIds}
      />
      {/* Phases 046–050: Lunar Ecosystems, Gravity Chambers, Alien City, Expeditions & Polar Base */}
      <MoonExpansionBatch10_3D
        facilityLevels={facilityLevels}
        solvedChamberIds={solvedChamberIds}
      />
      {/* Phases 051–055: Alien Species, Territories, Bosses, Stealth & Tracking */}
      <MoonExpansionBatch11_3D
        pacifiedTerritoryIds={pacifiedTerritoryIds}
        bossStage={bossStage}
        bossDefeated={bossDefeated}
        scannedTrackIds={scannedTrackIds}
      />
      {/* Phases 056–060: Hostile Patrols, Camouflage, Base Defence, Rescue & Invasion */}
      <MoonExpansionBatch12_3D
        neutralizedPatrolIds={neutralizedPatrolIds}
        revealedCamoIds={revealedCamoIds}
        reinforcedDefenseIds={reinforcedDefenseIds}
        rescuedResearcherIds={rescuedResearcherIds}
        invasionActive={invasionActive}
      />
      {/* Phases 061–065: Alien Nests, Peaceful Species, Glyphs, Tech & AI Intel */}
      <MoonExpansionBatch13_3D
        investigatedNestIds={investigatedNestIds}
        decodedGlyphIds={decodedGlyphIds}
        collectedTechIds={collectedTechIds}
        enemyAwareness={enemyAwareness}
      />
      {/* Phases 066–070: Tactical Combat, Environmental Hazards, Zero-G, Defence Ops & Titan Boss */}
      <MoonExpansionBatch14_3D
        triggeredHazardIds={triggeredHazardIds}
        clearedZeroGIds={clearedZeroGIds}
        defenceCompleted={defenceCompleted}
        legendaryBossDefeated={legendaryBossDefeated}
      />
      {/* Phases 071–075: Non-Lethal Pods, O2 Missions, Civilisation Stele & Ecosystem Spire */}
      <MoonExpansionBatch15_3D
        capturedSpecimenIds={capturedSpecimenIds}
        completedO2MissionIds={completedO2MissionIds}
        ecosystemState={ecosystemState}
      />
      {/* Phases 076–080: Holographic Story Command Table & EVA Training Gates */}
      <MoonExpansionBatch16_3D completedTrainingCount={completedTrainingCount} />
      {/* Phases 081–085: LOSH Starlight Gazebo & Cross-World Mystery Holotable */}
      <MoonExpansionBatch17_3D
        loshStage={loshStage}
        discoveredClueCount={discoveredClueCount}
      />
      {/* Phases 086–090: Lost Astronaut Transponders & Multi-Region Orbital Arch */}
      <MoonExpansionBatch18_3D
        recoveredAstronautIds={recoveredAstronautIds}
        multiRegionCompletedCount={multiRegionCompletedCount}
      />
      {/* Phases 091–095: Extraction Beacon Pad & Legendary Relic Shrine */}
      <MoonExpansionBatch19_3D
        expeditionComplete={expeditionComplete}
        legendaryCount={legendaryCount}
      />
      {/* Phases 096–100: Loadout Prep Pad & Post-Campaign Jump Gate */}
      <MoonExpansionBatch20_3D postCampaignCount={postCampaignCount} />
      {/* Phases 101–105: Acoustic Voice Telemetry Beacon */}
      <MoonExpansionBatch21_3D activeSpeakerId={activeSpeakerId} />
      {/* Phases 106–110: Lip-Sync & Spacesuit Respiration Telemetry */}
      <MoonExpansionBatch22_3D lipSyncActive={lipSyncActive} exertionLevel={exertionLevel} />
      {/* Phases 111–115: Emergency Radio Mast */}
      <MoonExpansionBatch23_3D activeBroadcastId={activeBroadcastId} />
      {/* Phases 116–120: Companion Assist Drone */}
      <MoonExpansionBatch24_3D activeCompanionId={activeCompanionId} />
      {/* Phases 121–125: Alien Acoustic Crystal */}
      <MoonExpansionBatch25_3D lastAlienAudioId={lastAlienAudioId} />
      {/* Phases 126–130: Futuristic Vehicles & Transit Showcase Bay */}
      <MoonExpansionBatch26_3D activeVehicleId={activeGroundVehicleId} />
      {/* Phases 131–135: Heavy Mining, Hovercraft & Maglev */}
      <MoonExpansionBatch27_3D hoverAltitudeM={hoverAltitudeM} />
      {/* Phases 136–140: Aerial Drone, Starling Personal Craft & Cargo Dock */}
      <MoonExpansionBatch28_3D droneDeployed={droneDeployed} personalInFlight={personalInFlight} />
      {/* Phases 141–145: Cockpit Telemetry & Launch Pad Ring */}
      <MoonExpansionBatch29_3D hullIntegrityPct={hullIntegrityPct} flightStageIndex={flightStageIndex} />
      {/* Phases 146–150: Garage Customisation Bay & Slalom Gates */}
      <MoonExpansionBatch30_3D paintHex={paintHex} underglowHex={underglowHex} />
      {/* Phases 151–155: Wildarion Space HQ, Labs, Quarters & Refinery */}
      <MoonExpansionBatch31_3D
        hqExpandedCount={hqExpandedCount}
        labUpgradeCount={labUpgradeCount}
        quartersThemeHex={quartersThemeHex}
        assembledCount={assembledCount}
      />
      {/* Phases 156–160: Resource Extraction Drill, Optical Furnace & Tech Holo-Array */}
      <MoonExpansionBatch32_3D
        extractorActiveCount={extractorActiveCount}
        unlockedTechCount={unlockedTechCount}
        completedExperimentCount={completedExperimentCount}
      />
      {/* Phases 161–165: Lunar Habitat Domes & Oxygen Electrolysis Manifold */}
      <MoonExpansionBatch33_3D
        suitTrimHex={suitTrimHex}
        habitatCount={habitatCount}
        oxygenDistributionActive={oxygenDistributionActive}
      />
      {/* Phases 166–170: Solar Power Station, Water Cistern, Greenhouse & Robot */}
      <MoonExpansionBatch34_3D
        batteryKwh={batteryKwh}
        harvestedFoodUnits={harvestedFoodUnits}
      />
      {/* Phases 171–175: Discovery Exhibition Museum & Security Perimeter Pylon */}
      <MoonExpansionBatch35_3D
        engineUpgradeCount={engineUpgradeCount}
        securityActiveCount={securityActiveCount}
        curatedExhibitCount={curatedExhibitCount}
        unlockedMilestoneCount={unlockedMilestoneCount}
      />
      {/* Phases 176–180: Cooperative Expedition Uplink & Boss Scale Monolith */}
      <MoonExpansionBatch36_3D
        expeditionCount={expeditionCount}
        bossEngagedCount={bossEngagedCount}
        scienceEventCount={scienceEventCount}
      />
      {/* Phases 181–185: Rover Timing Arch, Camera Tripod & Discovery Board */}
      <MoonExpansionBatch37_3D
        roverRacesRecorded={roverRacesRecorded}
        photoCount={photoCount}
        pinnedEvidenceCount={pinnedEvidenceCount}
      />
      {/* Phases 186–190: Cooperative Base Truss & Speedrun Chronometer Gate */}
      <MoonExpansionBatch38_3D
        coopBuildStagesTotal={coopBuildStagesTotal}
        speedrunClearedCount={speedrunClearedCount}
      />
      {/* Phases 191–195: Profile Holo-Totem & Seasonal Archive Beacon */}
      <MoonExpansionBatch39_3D
        profileEmblemHex={profileEmblemHex}
        unlockedBadgeCount={unlockedBadgeCount}
        seasonalReplayedCount={seasonalReplayedCount}
      />
      {/* Phases 196–200: Cooperative Puzzle Prism Array & Spectator Drone */}
      <MoonExpansionBatch40_3D
        solvedPuzzleCount={solvedPuzzleCount}
        spectatorActive={spectatorActive}
      />
      {/* Phases 201–205: Dynamic Weather, Rain PBR & Daylight Calibration Rig */}
      <MoonExpansionBatch41_3D
        weatherId={weatherId}
        rainWetness={rainWetness}
        fogEnabled={fogEnabled}
        iblIntensity={iblIntensity}
        daylightPhaseId={daylightPhaseId}
      />
      {/* Phases 206–210: Suspension Articulation Rig, Footprint Strip & Water Basin */}
      <MoonExpansionBatch42_3D
        suspensionProfileId={suspensionProfileId}
        footprintsEnabled={footprintsEnabled}
        waterRippleCount={waterRippleCount}
      />
      {/* Phases 211–215: Instanced Wind Flora, Destructible Crust & Cargo Block */}
      <MoonExpansionBatch43_3D
        windPresetId={windPresetId}
        fracturedPropCount={fracturedPropCount}
        lastImpulseMeters={lastImpulseMeters}
      />
      {/* Phases 216–220: Helmet Reflection Stand, Inspection Pedestal & Console */}
      <MoonExpansionBatch44_3D
        visorCoatingId={visorCoatingId}
        suitIntegrityPct={suitIntegrityPct}
      />
      {/* Phases 221–225: Holographic Projector Table & Environmental Storytelling */}
      <MoonExpansionBatch45_3D
        activeHoloScreen={activeHoloScreen}
        holoStoryClueCount={holoStoryClueCount}
      />
      {/* Phases 226–230: 36-Month Expedition Chronology Obelisk & Alien Tech Vault */}
      <MoonExpansionBatch46_3D
        masteryRank={masteryRank36}
        alienTechCount={alienTechCount36}
      />
      {/* Phases 231–235: Ancient Civilisation Archive Stele & Flagship Drydock */}
      <MoonExpansionBatch47_3D
        decodedArchiveCount={decodedArchiveCount}
        legendaryCraftStage={legendaryCraftStage}
      />
      {/* Phases 236–240: Survival Expedition Beacon & Quarterly Expansion Arch */}
      <MoonExpansionBatch48_3D
        survivalModeActive={survivalModeActive}
        permadeathOptIn={permadeathOptIn}
        activeQuarterlyCount={activeQuarterlyCount}
      />
      {/* Phases 241–245: Grand Discovery Museum Wing & Rare Alien Hologram */}
      <MoonExpansionBatch49_3D
        catalogedAlienCount={catalogedAlienCount}
        curatedHallCount={curatedHallCount}
      />
      {/* Phases 246–250: Interplanetary Endgame Gate & Evolving Universe Orrery */}
      <MoonExpansionBatch50_3D
        interplanetaryCount={interplanetaryCount}
        universeSectorCount={universeSectorCount}
      />
      {/* Phases 251–255: Production CDN & Cloud Backup Telemetry Relay */}
      <MoonExpansionBatch51_3D
        activeEnv={hostingEnv}
        bundleCacheGeneration={bundleCacheGeneration}
      />
      {/* Phases 256–260: Wildarion 260-Phase Command Spire & Live-Ops Core */}
      <MoonExpansionBatch52_3D
        ciGatesPassedCount={ciGatesPassedCount}
        restoreDrillVerified={restoreDrillVerified}
      />

      {/* Colossal Spaced-Out Cities, Jungle w/ Animals, Golf Club, Arena & Observatory (Distance-streamed for zero lag!) */}
      <DistanceCull center={[-290, 0, -280]} maxDist={230}>
        <O2City3D />
      </DistanceCull>
      <DistanceCull center={[295, 0, 285]} maxDist={175}>
        <MarsDioramaOutpost />
      </DistanceCull>
      <DistanceCull center={[0, 0, -295]} maxDist={195}>
        <MoonForest3D isCompact={isCompact} />
      </DistanceCull>
      <DistanceCull center={[240, 0, -320]} maxDist={220}>
        <VipMoonCity3D isCompact={isCompact} />
      </DistanceCull>
      <DistanceCull center={[205, 0, -85]} maxDist={175}>
        <LunarGolfClub3D />
      </DistanceCull>
      <DistanceCull center={[-215, 0, 75]} maxDist={180}>
        <LunarHoverArena3D />
      </DistanceCull>
      <DistanceCull center={[0, 0, 415]} maxDist={190}>
        <CrystalObservatory3D />
      </DistanceCull>
      <DistanceCull center={[0, 0, -7]} maxDist={140}>
        <DeliveryBay3D />
      </DistanceCull>
      <LivingWorld3D
        isCompact={isCompact}
        playerPosRef={posRef}
        botMode={botMode}
        botSpeedMult={botSpeedMult}
        activeWaypoint={activeWaypoint}
      />
      {/* Luna pet follower removed per user request */}
      <DistanceCull center={AMUSEMENT_PARK_POS} maxDist={220}>
        <LunarAmusementPark3D />
      </DistanceCull>
      <DistanceCull center={PET_WORLD_POS} maxDist={190}>
        <MoonPetWorld3D />
      </DistanceCull>
      <DistanceCull center={HOME_PLOT_POS} maxDist={180}>
        <PlayerHomePlot3D
          styleId={homeStyleId}
          wallColor={wallColor}
          furniture={furniture}
          paintingUrl={paintingUrl}
        />
      </DistanceCull>
      <DistanceCull center={SPORTS_COMPLEX_POS} maxDist={200}>
        <LunarSportsComplex3D />
      </DistanceCull>
      <DistanceCull center={WATER_PARK_POS} maxDist={200}>
        <LunarWaterPark3D />
      </DistanceCull>
      <DistanceCull center={MUSIC_STUDIO_POS} maxDist={190}>
        <MusicStudio3D />
      </DistanceCull>
      {/* Global World Systems (NEVER culled by Music Studio distance!) */}
      <HuntWorld3D />
      <OuterSectorsTerrain3D
        playerPos={outerSectorPos}
        surfaceTex={surfaceTex}
        activeChallengePos={activeChallengePos}
      />
      <EcosystemAndBossArenas3D />
      <RaceTrack3D />
      <LocationNameBoards3D />
      <FarSpacePlanets3D isCompact={isCompact} />
      <MoonBaseModules3D builtModules={builtBaseModules} />
      {expeditions.length > 0 && (
        <ExpeditionCaves3D sites={expeditions} openedIds={openedChestIds} />
      )}
      <DistanceCull center={[-278, 0, -262]} maxDist={160}>
        <CityDeliveryPartner position={[-278, 0.14, -262]} label="O2 DELIVERY DROP-OFF" />
      </DistanceCull>
      <DistanceCull center={[228, 0, -298]} maxDist={160}>
        <CityDeliveryPartner position={[228, 0.14, -298]} label="VIP DELIVERY DROP-OFF" />
      </DistanceCull>
      <DistanceCull center={PERSIAN_CITY_POS} maxDist={220}>
        <PersianCity3D />
      </DistanceCull>
      <DistanceCull center={DOCKSIDE_CITY_POS} maxDist={220}>
        <DocksideCity3D />
      </DistanceCull>
      <DistanceCull center={CYBER_CITY_POS} maxDist={230}>
        <CyberCity3D />
      </DistanceCull>
      <DistanceCull center={JAPANESE_TEMPLE_POS} maxDist={200}>
        <JapaneseTemple3D />
      </DistanceCull>

      {/* 8 Brand-New Outer-Ring Lunar Mega Cities & Districts (distance-culled for 60 FPS!) */}
      <DistanceCull center={NEO_TOKYO_POS} maxDist={230}>
        <NeoTokyoCity3D />
      </DistanceCull>
      <DistanceCull center={CITADEL_POS} maxDist={220}>
        <DesertCitadel3D />
      </DistanceCull>
      <DistanceCull center={SPACEPORT_POS} maxDist={220}>
        <SpaceportBase3D />
      </DistanceCull>
      <DistanceCull center={CASTLE_POS} maxDist={220}>
        <FantasyCastle3D />
      </DistanceCull>
      <DistanceCull center={STADIUM_POS} maxDist={220}>
        <DomeStadium3D />
      </DistanceCull>
      <DistanceCull center={MINING_POS} maxDist={220}>
        <MiningOutpost3D />
      </DistanceCull>
      <DistanceCull center={LIGHTHOUSE_POS} maxDist={210}>
        <LighthouseHarbor3D />
      </DistanceCull>
      <DistanceCull center={ARCTIC_POS} maxDist={210}>
        <ArcticStation3D />
      </DistanceCull>

      {/* 10 Brand-New Far-Frontier Wonder Cities (r = 980–1140m, distance-culled for 60 FPS!) */}
      <DistanceCull center={ACROPOLIS_POS} maxDist={240}>
        <AcropolisCity3D />
      </DistanceCull>
      <DistanceCull center={STEAMPUNK_POS} maxDist={220}>
        <SteampunkCity3D />
      </DistanceCull>
      <DistanceCull center={SKY_ISLAND_POS} maxDist={240}>
        <SkyIslandCity3D />
      </DistanceCull>
      <DistanceCull center={PYRAMID_POS} maxDist={240}>
        <MayanPyramidCity3D />
      </DistanceCull>
      <DistanceCull center={CARGO_PORT_POS} maxDist={240}>
        <CargoPortCity3D />
      </DistanceCull>
      <DistanceCull center={SOLAR_FARM_POS} maxDist={220}>
        <SolarFarmCity3D />
      </DistanceCull>
      <DistanceCull center={WINDMILL_POS} maxDist={220}>
        <WindmillVillage3D />
      </DistanceCull>
      <DistanceCull center={BIODOME_POS} maxDist={240}>
        <BiodomeColony3D />
      </DistanceCull>
      <DistanceCull center={CATHEDRAL_POS} maxDist={240}>
        <CathedralRuins3D />
      </DistanceCull>
      <DistanceCull center={NEON_MARKET_POS} maxDist={240}>
        <NeonMarketCity3D />
      </DistanceCull>

      {/* 10 Unique Roadside Journey Landmarks along every route between cities */}
      {ROADSIDE_LANDMARKS.map((item) => (
        <DistanceCull key={item.id} center={item.pos} maxDist={195}>
          <RoadsideLandmark3D item={item} />
        </DistanceCull>
      ))}

      {/* NE Night Market: Chinese Food Stall Plaza (1.5× spacious!) */}
      <DistanceCull center={[62, 0, -50]} maxDist={130}>
        <group position={[62, 0, -50]} scale={1.5}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[7.4, 7.9, 0.14, 32]} />
            <meshStandardMaterial color="#1F171A" roughness={0.78} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[7.35, 0.09, 10, 48]} />
            <meshStandardMaterial color="#EF4444" emissive="#B91C1C" emissiveIntensity={1.1} />
          </mesh>
          <group position={[0, 0.14, 0]} rotation={[0, -0.55, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="user_chinese_food_stall.glb" />
            </Suspense>
          </group>
          <Html position={[0, 6.2, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3 py-1 bg-[#220B0B]/90 border-2 border-[#F97316] rounded-full text-[11px] font-display font-bold uppercase tracking-wider text-[#FED7AA] whitespace-nowrap shadow-xl pointer-events-none">
              NIGHT FOOD STALL • NE
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* Paati's Recipe Book (deferred until after frame-1 paint) */}
      {propsReady && (
        <group position={[1.15, 0.96, -8.25]} rotation={[0, 0.35, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="user_recipe_book.glb" />
          </Suspense>
        </group>
      )}

      {/* Spread-Out Lunar Frontier Landmarks (Distance-streamed & Scaled 1.85–2.1×) */}
      <DistanceCull center={[185, 0, 195]} maxDist={145}>
        <group position={[185, 0, 195]} rotation={[0, -0.7, 0]} scale={1.9}>
          <Suspense fallback={null}>
            <GlbModel file="user_bastet_statue.glb" />
          </Suspense>
        </group>
      </DistanceCull>

      {/* Sketchfab CC-BY Pragyan Rover, Glowing Crystals, Sci-Fi Console, Lamps & Courier Robot (deferred for instant frame 1) */}
      {propsReady && (
        <>
          <group position={[-6.5, 0, 14.5]} rotation={[0, 0.65, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_pragyan_rover.glb" />
            </Suspense>
          </group>
          <group position={[-11.8, 0, -1.2]} rotation={[0, 1.25, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sf_courier_robot.glb" />
            </Suspense>
          </group>
          {[
            [-9.2, 0, -1.8, 0],
            [9.2, 0, -1.8, Math.PI],
            [-7.5, 0, 10.5, 0],
            [7.5, 0, 10.5, Math.PI],
          ].map(([lx, ly, lz, lry], idx) => (
            <group key={`baselamp-${idx}`} position={[lx, ly, lz]} rotation={[0, lry, 0]}>
              <Suspense fallback={null}>
                <GlbModel file="sf_scifi_lamp.glb" />
              </Suspense>
            </group>
          ))}
          <group position={[18.5, 0, 19.5]} rotation={[0, 0.4, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_crystals.glb" />
            </Suspense>
          </group>
          <group position={[22.5, 0, 15.0]} rotation={[0, -0.8, 0]} scale={[0.85, 0.85, 0.85]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_crystals.glb" />
            </Suspense>
          </group>
          <group position={[-16.2, 0.14, -4.5]} rotation={[0, -0.45, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_console.glb" />
            </Suspense>
          </group>
          <group position={[-1.1, 0.96, -8.2]} rotation={[0, 0.25, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_cloud_tea.glb" />
            </Suspense>
          </group>
          <group position={[-21, 0.14, -7]} rotation={[0, 0.4, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_scifi_box.glb" />
            </Suspense>
          </group>
          <group position={[26, 0, -10]} rotation={[0, -0.3, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_solar_panel.glb" />
            </Suspense>
          </group>
          <group position={[29.5, 0, -10]} rotation={[0, -0.3, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_solar_panel.glb" />
            </Suspense>
          </group>

          {/* Floating Wind-Stone Space Crystals High in Zero-G Sky (never on the Moon!) */}
          {[
            { pos: [-22, 24, -26] as [number, number, number], rot: [0.3, 0.4, 0.2] as [number, number, number], scale: 1.5 },
            { pos: [32, 27, -28] as [number, number, number], rot: [-0.2, 1.1, 0.35] as [number, number, number], scale: 1.8 },
            { pos: [12, 23, 32] as [number, number, number], rot: [0.25, -0.8, -0.2] as [number, number, number], scale: 1.4 },
          ].map((sc, idx) => (
            <group key={`space-crystal-${idx}`} position={sc.pos} rotation={sc.rot} scale={sc.scale}>
              <Suspense fallback={null}>
                <GlbModel file="user_space_crystals.glb" />
              </Suspense>
            </group>
          ))}
        </>
      )}
      <DistanceCull center={[48, 0, 48]} maxDist={90}>
        <group position={[52, 0, 44]} rotation={[0, 0.6, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_mushrooms.glb" />
          </Suspense>
        </group>
        <group position={[44, 0, 52]} rotation={[0, -0.5, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_mushrooms.glb" />
          </Suspense>
        </group>
      </DistanceCull>

      {/* Distant Spacious Moon Landmarks (Distance-streamed for smooth 60 FPS) */}
      <DistanceCull center={[-46, 0, -52]} maxDist={115}>
        <group position={[-46, 0, -52]} rotation={[0, 0.3, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_radio_tower.glb" />
          </Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[48, 0, -92]} maxDist={120}>
        <group position={[48, 0, -92]} rotation={[0, -0.6, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_starship.glb" />
          </Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[0, 0, -185]} maxDist={145}>
        <group position={[0, 0, -185]} scale={1.6}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_portal_gateway.glb" />
          </Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-250, 0, -250]} maxDist={160}>
        <group position={[-250, 2.2, -250]} rotation={[0, 0.8, 0]} scale={1.5}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_buster_drone.glb" />
          </Suspense>
        </group>
      </DistanceCull>

      <DistanceCull center={[-185, 0, 195]} maxDist={145}>
        <group position={[-185, 0, 195]} rotation={[0, 0.65, 0]} scale={1.85}>
          <Suspense fallback={null}>
            <GlbModel file="user_wooden_house.glb" />
          </Suspense>
        </group>
      </DistanceCull>
      <DistanceCull center={[-245, 0, -55]} maxDist={155}>
        <group position={[-245, 0, -55]} rotation={[0, 0.4, 0]} scale={1.85}>
          <Suspense fallback={null}>
            <GlbModel file="user_abandoned_street.glb" />
          </Suspense>
        </group>
      </DistanceCull>

      {/* Far South Bayou Crater: Living Swamp Cabin (2.0×) */}
      <DistanceCull center={[0, 0, 285]} maxDist={165}>
        <group position={[0, 0, 285]} scale={2.0}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[7.2, 7.8, 0.14, 32]} />
            <meshStandardMaterial color="#0E211A" metalness={0.4} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[7.1, 0.1, 8, 40]} />
            <meshStandardMaterial color="#22C55E" emissive="#16A34A" emissiveIntensity={1.4} />
          </mesh>
          <group position={[0, 0.14, 0]} rotation={[0, 0.3, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="user_swamp_cabin.glb" />
            </Suspense>
          </group>
          <Html position={[0, 5.5, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3 py-1 bg-[#071A12]/90 border-2 border-[#22C55E] rounded-full text-xs font-display font-bold uppercase text-[#86EFAC] whitespace-nowrap shadow-xl pointer-events-none">
              SWAMP CABIN • SOUTH BAYOU
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* NE Corner: Command Loft Office Outpost (1.95×) */}
      <DistanceCull center={[320, 0, -245]} maxDist={165}>
        <group position={[320, 0, -245]} scale={1.95}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[9.5, 10.2, 0.14, 36]} />
            <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[9.4, 0.11, 10, 48]} />
            <meshStandardMaterial color="#14B8A6" emissive="#14B8A6" emissiveIntensity={1.5} />
          </mesh>
          <group position={[0, 0.14, 0]} rotation={[0, -0.75, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="user_loft_office.glb" />
            </Suspense>
          </group>
          <Html position={[0, 6.2, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3 py-1 bg-[#041E1C]/90 border-2 border-[#14B8A6] rounded-full text-xs font-display font-bold uppercase text-[#5EEAD4] whitespace-nowrap shadow-xl pointer-events-none">
              LUNAR COMMAND LOFT • NE CORNER
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* SW Corner: Velnoria Midnight Sanctuary (2.0×) */}
      <DistanceCull center={[-295, 0, 285]} maxDist={165}>
        <group position={[-295, 0, 285]} scale={2.0}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[7.8, 8.4, 0.14, 36]} />
            <meshStandardMaterial color="#140C24" metalness={0.5} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[7.7, 0.11, 10, 48]} />
            <meshStandardMaterial color="#A855F7" emissive="#9333EA" emissiveIntensity={1.6} />
          </mesh>
          <group position={[0, 0.14, 0]} rotation={[0, 0.75, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="user_velnoria.glb" />
            </Suspense>
          </group>
          <Html position={[0, 3.6, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3 py-1 bg-[#140724]/90 border-2 border-[#A855F7] rounded-full text-xs font-display font-bold uppercase text-[#E9D5FF] whitespace-nowrap shadow-xl pointer-events-none">
              MIDNIGHT SANCTUARY • SW CORNER
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* Far East: Alien World Bio-Sector (2.1×) */}
      <DistanceCull center={[340, 0, 0]} maxDist={175}>
        <group position={[340, 0, 0]} scale={2.1}>
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[12.8, 13.5, 0.14, 40]} />
            <meshStandardMaterial color="#180822" metalness={0.45} roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[12.7, 0.12, 10, 56]} />
            <meshStandardMaterial color="#EC4899" emissive="#DB2777" emissiveIntensity={1.6} />
          </mesh>
          <group position={[0, 0.14, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="user_alien_world.glb" />
            </Suspense>
          </group>
          <Html position={[0, 7.2, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3 py-1 bg-[#1D0522]/90 border-2 border-[#EC4899] rounded-full text-xs font-display font-bold uppercase text-[#F9A8D4] whitespace-nowrap shadow-xl pointer-events-none">
              ALIEN WORLD • FAR EAST
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* Far West: Stone Monument Sector (1.9× Sanctuary Terrace) */}
      <DistanceCull center={[-340, 0, 0]} maxDist={180}>
        <group position={[-340, 0, 0]} scale={1.9}>
          {/* Lower stepped basalt plinth */}
          <mesh position={[0, 0.05, 0]} receiveShadow>
            <cylinderGeometry args={[14.8, 15.6, 0.14, 48]} />
            <meshStandardMaterial color="#252C36" metalness={0.22} roughness={0.72} />
          </mesh>
          {/* Inner brushed granite deck */}
          <mesh position={[0, 0.14, 0]} receiveShadow>
            <cylinderGeometry args={[13.2, 13.7, 0.14, 48]} />
            <meshStandardMaterial color="#333C49" metalness={0.18} roughness={0.78} />
          </mesh>
          {/* Subtle champagne-gold memorial trim ring */}
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[13.25, 0.09, 12, 64]} />
            <meshStandardMaterial color="#D6B36A" emissive="#9A722A" emissiveIntensity={0.7} metalness={0.65} roughness={0.32} />
          </mesh>
          {/* Outer understated stone rim */}
          <mesh position={[0, 0.13, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[14.82, 0.07, 10, 64]} />
            <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.55} />
          </mesh>
          {/* 4 Architectural Warm Stone-Lantern Pillars */}
          {[
            [10.2, 0, 10.2],
            [-10.2, 0, 10.2],
            [10.2, 0, -10.2],
            [-10.2, 0, -10.2],
          ].map(([px, py, pz], idx) => (
            <group key={idx} position={[px, py + 0.18, pz]}>
              <mesh position={[0, 0.85, 0]}>
                <cylinderGeometry args={[0.16, 0.24, 1.7, 8]} />
                <meshStandardMaterial color="#475569" roughness={0.65} metalness={0.25} />
              </mesh>
              <mesh position={[0, 1.82, 0]}>
                <octahedronGeometry args={[0.24, 0]} />
                <meshStandardMaterial color="#FEF3C7" emissive="#D6B36A" emissiveIntensity={2.0} />
              </mesh>
            </group>
          ))}
          {/* Leveled 3D Photogrammetry Stone Monument (inset cleanly inside the 13.25m gold ring) */}
          <group position={[0, 0.2, 0]} rotation={[0, 0.35, 0]} scale={0.84}>
            <Suspense fallback={null}>
              <GlbModel file="user_cemetery.glb" />
            </Suspense>
          </group>
          <Html position={[0, 6.2, 0]} center zIndexRange={[10, 0]}>
            <div className="px-3.5 py-1 bg-[#141922]/90 border border-[#D6B36A]/80 rounded-full text-[11px] font-display font-bold uppercase tracking-wider text-[#FDE68A] whitespace-nowrap shadow-2xl backdrop-blur-sm pointer-events-none">
              STONE MONUMENT • FAR WEST
            </div>
          </Html>
        </group>
      </DistanceCull>

      {/* Embossed 3D Gold Moon Coins along the Settlement Path (disappear when collected!) */}
      {WORLD_COINS.filter((c) => !collectedCoinIds.includes(c.id)).map((coin) => (
        <LunarCoin3D key={coin.id} position={coin.position} />
      ))}

      {/* 3D Displaced Apollo Lunar Surface, Craters, Rocks & Dust Particles */}
      <LunarTerrain3D surfaceTex={surfaceTex} normalTex={normalTex} />

      {/* Titanium Base Walkways with Glowing Edge Strips */}
      <mesh position={[0, 0.03, -4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 2.4]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.035, -2.85]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[36, 0.08]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0, 0.03, 6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.4, 24]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.55} />
      </mesh>

      {/* ZONE 0: PAATI'S LUNAR KITCHEN */}
      <group position={[0, 0, -7]}>
        {/* Titanium Pad + Gold Thermal Trim */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.1, 5.4, 0.14, 36]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.05, 0.06, 8, 48]} />
          <meshStandardMaterial color="#F59E0B" emissive="#F59E0B" emissiveIntensity={0.6} metalness={0.7} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.0, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FDE68A" transparent opacity={0.14} roughness={0.18} side={2} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.02, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#F59E0B" wireframe transparent opacity={0.18} />
        </mesh>
        {/* Sketchfab CC-BY 4.0 Stylized Modular Kitchen Set (Cabinets, Stove, Sink, Fridge, Microwave) */}
        <group position={[0, 0.12, -2.05]} rotation={[0, 0, 0]} scale={0.62}>
          <Suspense fallback={null}>
            <GlbModel file="sf_paati_kitchen.glb" />
          </Suspense>
        </group>

        {/* Warm Teak & Brass Serving Feast Table displaying Authentic Indian Main Dishes */}
        <group position={[0, 0.12, 2.05]}>
          <mesh position={[0, 0.44, 0]}>
            <boxGeometry args={[4.4, 0.08, 1.1]} />
            <meshStandardMaterial color="#7C4A27" roughness={0.55} metalness={0.08} />
          </mesh>
          <mesh position={[0, 0.49, 0]}>
            <boxGeometry args={[4.48, 0.03, 1.18]} />
            <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.75} />
          </mesh>
          {[
            [-1.95, -0.4],
            [1.95, -0.4],
            [-1.95, 0.4],
            [1.95, 0.4],
          ].map(([lx, lz], i) => (
            <mesh key={`tleg-${i}`} position={[lx, 0.21, lz]}>
              <cylinderGeometry args={[0.045, 0.04, 0.42, 10]} />
              <meshStandardMaterial color="#3F2B1D" roughness={0.7} />
            </mesh>
          ))}
          {propsReady && (
            <DistanceCull center={[0, 0, -7]} maxDist={34}>
              {[
                { file: "sf_dish_thali.glb", x: -1.65, z: 0, ry: 0.35 },
                { file: "sf_dish_idli.glb", x: -0.82, z: 0.05, ry: -0.25 },
                { file: "sf_dish_biryani.glb", x: 0, z: -0.02, ry: 0.6 },
                { file: "sf_dish_butter_chicken.glb", x: 0.86, z: 0.02, ry: -0.4 },
                { file: "sf_dish_palak_paneer.glb", x: 1.7, z: 0, ry: 0.2 },
              ].map((d) => (
                <group key={d.file} position={[d.x, 0.51, d.z]} rotation={[0, d.ry, 0]}>
                  <Suspense fallback={null}>
                    <GlbModel file={d.file} />
                  </Suspense>
                </group>
              ))}
            </DistanceCull>
          )}
        </group>

        {/* Side Buffet Table: Samosa, Gulab Jamun, Dal Thali, Curry, Chapati & Naan (Desktop/Tablet) */}
        {!isCompact && (
          <group position={[2.85, 0.12, -0.15]} rotation={[0, -Math.PI / 2, 0]}>
            <mesh position={[0, 0.44, 0]}>
              <boxGeometry args={[3.4, 0.08, 1.0]} />
              <meshStandardMaterial color="#6D3F22" roughness={0.55} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.49, 0]}>
              <boxGeometry args={[3.48, 0.03, 1.06]} />
              <meshStandardMaterial color="#D4AF37" roughness={0.3} metalness={0.75} />
            </mesh>
            {[
              [-1.48, -0.36],
              [1.48, -0.36],
              [-1.48, 0.36],
              [1.48, 0.36],
            ].map(([lx, lz], i) => (
              <mesh key={`sleg-${i}`} position={[lx, 0.21, lz]}>
                <cylinderGeometry args={[0.04, 0.035, 0.42, 10]} />
                <meshStandardMaterial color="#3F2B1D" roughness={0.7} />
              </mesh>
            ))}
            {propsReady && (
              <DistanceCull center={[0, 0, -7]} maxDist={34}>
                {[
                  { file: "sf_dish_samosa.glb", x: -1.45, z: 0.12, ry: 0.2 },
                  { file: "sf_dish_gulab_jamun.glb", x: -0.95, z: -0.14, ry: -0.3 },
                  { file: "sf_dish_dal_thali.glb", x: -0.45, z: 0.1, ry: 0.5 },
                  { file: "sf_dish_curry.glb", x: 0.08, z: -0.12, ry: -0.4 },
                  { file: "sf_dish_tandoori_prawn.glb", x: 0.58, z: 0.12, ry: 0.35 },
                  { file: "sf_dish_chapati.glb", x: 1.06, z: -0.12, ry: 0.15 },
                  { file: "sf_dish_naan.glb", x: 1.48, z: 0.1, ry: -0.2 },
                ].map((d) => (
                  <group key={d.file} position={[d.x, 0.51, d.z]} rotation={[0, d.ry, 0]} scale={0.78}>
                    <Suspense fallback={null}>
                      <GlbModel file={d.file} />
                    </Suspense>
                  </group>
                ))}
              </DistanceCull>
            )}
          </group>
        )}
        <Html position={[0, 5.4, 0]} center zIndexRange={[10, 0]}>
          <div className="px-2.5 py-0.5 bg-[#000015]/85 border border-[#F59E0B]/70 rounded text-[10px] font-orbitron font-bold text-[#FCD052] whitespace-nowrap pointer-events-none">
            PAATI&apos;S KITCHEN
          </div>
        </Html>
      </group>
      <PaatiNpc position={[0, 0, -6.5]} />

      {/* LOCATION A: LUNAR GREENHOUSE */}
      <group position={[18, 0, -4]}>
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.4, 5.7, 0.14, 36]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.4, 0.06, 8, 48]} />
          <meshStandardMaterial color="#1DE29B" emissive="#1DE29B" emissiveIntensity={0.6} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.4, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#4ADE80" transparent opacity={0.14} roughness={0.18} side={2} />
        </mesh>
        <mesh>
          <sphereGeometry args={[5.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshBasicMaterial color="#CBD5E1" wireframe transparent opacity={0.25} />
        </mesh>
        {/* Hydroponic Planter Beds */}
        <mesh position={[0.5, 0.3, 1.2]} castShadow>
          <boxGeometry args={[3.2, 0.5, 1.2]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0.5, 0.65, 1.2]}>
          <boxGeometry args={[3.0, 0.22, 1.0]} />
          <meshStandardMaterial color="#22C55E" roughness={0.7} />
        </mesh>
        <Html position={[0, 5.8, 0]} center zIndexRange={[10, 0]}>
          <div className="px-2.5 py-0.5 bg-[#000015]/85 border border-[#1DE29B]/70 rounded text-[10px] font-orbitron font-bold text-[#1DE29B] whitespace-nowrap pointer-events-none">
            LUNAR GREENHOUSE
          </div>
        </Html>
      </group>

      {/* LOCATION C: APOLLO-STYLE SUPPLY & RESEARCH HABITAT */}
      <group position={[-18, 0, -4]}>
        {/* Metallic Titanium Landing Pad + Hazard Rim */}
        <mesh position={[0, 0.06, 0]} receiveShadow>
          <cylinderGeometry args={[5.2, 5.5, 0.14, 36]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[5.2, 0.06, 8, 48]} />
          <meshStandardMaterial
            color={worldState?.oxygenRepaired ? "#1DE29B" : "#38BDF8"}
            emissive={worldState?.oxygenRepaired ? "#1DE29B" : "#38BDF8"}
            emissiveIntensity={0.7}
          />
        </mesh>

        {/* User-uploaded Sci-fi Lab GLB (replaces primitive Research Habitat box) */}
        <group position={[0, 0.14, -1.2]} rotation={[0, 0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="user_scifi_lab.glb" />
          </Suspense>
        </group>

        {/* Oxygen & Power Console */}
        <mesh position={[0.4, 0.75, 2.4]} castShadow>
          <boxGeometry args={[1.3, 1.4, 0.7]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0.4, 1.05, 2.77]}>
          <planeGeometry args={[0.85, 0.45]} />
          <meshStandardMaterial
            color={worldState?.oxygenRepaired ? "#1DE29B" : "#38BDF8"}
            emissive={worldState?.oxygenRepaired ? "#1DE29B" : "#38BDF8"}
            emissiveIntensity={1.2}
          />
        </mesh>

        <Html position={[0, 4.9, 0]} center zIndexRange={[10, 0]}>
          <div className="px-2.5 py-0.5 bg-[#000015]/85 border border-[#38BDF8]/70 rounded text-[10px] font-orbitron font-bold text-[#38BDF8] whitespace-nowrap pointer-events-none">
            SCI-FI LAB
          </div>
        </Html>
      </group>

      {/* LOCATION B: CRATER EXPLORATION ZONE + ROVER */}
      <group position={[0, 0, 18]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[3.5, 5.0, 32]} />
          <meshStandardMaterial color="#3B4254" roughness={0.95} />
        </mesh>
        {/* Blender-Exported Lunar Rover */}
        <group position={[-6, 0, -5]}>
          <Suspense fallback={null}>
            <GlbModel file="lunar_rover.glb" />
          </Suspense>
        </group>
        <Html position={[0, 2.8, 0]} center zIndexRange={[10, 0]}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#BDD6E6]/60 text-xs font-display text-[#BDD6E6] whitespace-nowrap">
            CRATER EXPLORATION ZONE
          </div>
        </Html>
      </group>

      {/* LOCATION D: ALIEN TERRITORY (Blender Glowing Crystals & Alien Mushrooms) */}
      <group position={[18, 0, 18]}>
        <group position={[-2.5, 0, -1.5]}>
          <Suspense fallback={null}>
            <GlbModel file="crystal.glb" />
          </Suspense>
        </group>
        <group position={[2.8, 0, 1.8]} rotation={[0, 1.2, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="crystal.glb" scale={0.85} />
          </Suspense>
        </group>
        <Html position={[0, 3.4, 0]} center zIndexRange={[10, 0]}>
          <div className="px-3 py-1 bg-[#111726]/90 border border-[#A855F7] text-xs font-display text-[#C084FC] whitespace-nowrap">
            ALIEN TERRITORY
          </div>
        </Html>
      </group>

      {/* Settlement Official NPCs */}
      <SettlementCrewNpcs />

      {/* Collectible 3D Vegetables, Spices & Ingredients (disappear immediately once collected!) */}
      {WORLD_INTERACTABLES.filter(
        (t) => t.kind === "ingredient" && t.itemId && !collectedNodeIds.includes(t.id)
      ).map((node) => {
        const distFromOrigin = Math.hypot(node.position[0], node.position[2]);
        const el = (
          <Ingredient3DModel
            key={node.id}
            itemId={node.itemId!}
            position={node.position}
          />
        );
        return distFromOrigin > 46 ? (
          <DistanceCull key={node.id} center={[node.position[0], 0, node.position[2]]} maxDist={78}>
            {el}
          </DistanceCull>
        ) : (
          el
        );
      })}

      {/* Active World-Space Waypoint Beam */}
      {activeWaypoint && (
        <group position={activeWaypoint}>
          <mesh position={[0, 5, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 10, 12]} />
            <meshBasicMaterial color="#FBBF24" transparent opacity={0.28} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
            <ringGeometry args={[1.0, 1.35, 32]} />
            <meshBasicMaterial color="#FBBF24" transparent opacity={0.85} side={2} />
          </mesh>
        </group>
      )}

      {/* Fun Glowing Zero-G Star Gates (Kid-Friendly Speed & Coin Rings) */}
      {STAR_GATES.map((gate) => {
        const cleared = passedGatesRef.current.has(gate.id);
        return (
          <group key={gate.id} position={gate.pos}>
            <mesh>
              <torusGeometry args={[2.1, 0.14, 14, 36]} />
              <meshStandardMaterial
                color={cleared ? "#4ADE80" : gate.color}
                emissive={cleared ? "#22C55E" : gate.color}
                emissiveIntensity={cleared ? 0.6 : 1.9}
              />
            </mesh>
            {!cleared && (
              <Html position={[0, 2.75, 0]} center zIndexRange={[10, 0]}>
                <div
                  className="px-2 py-0.5 bg-[#000015]/85 border rounded-full text-[9px] font-display font-bold uppercase whitespace-nowrap pointer-events-none"
                  style={{ borderColor: gate.color, color: gate.color }}
                >
                  ★ BOOST GATE +15
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Traveling Plasma Bolt Projectiles */}
      {bolts.map((b) => (
        <FlyingPlasmaBolt key={b.id} origin={b.origin} dir={b.dir} />
      ))}

      {/* Zero-Gravity Floating Blood Droplets & Floating Damage Numbers */}
      {hitFx.map((fx) => (
        <ZeroGImpactBurst key={fx.id} position={fx.pos} dmg={fx.dmg} crit={fx.crit} />
      ))}

      {/* Allied Squad Astronauts defending the Moon Base perimeter (desktop only for 3x faster mobile/tablet FPS) */}
      {!isCompact && (
        <>
          <AstronautAvatar
            position={[9.5, terrainHeight(9.5, 12.5), 12.5]}
            rotationY={0.8}
            animation="walk"
            customization={kabirCustomization}
            label="SQUAD • KABIR"
            isFloating
            isFiring={false}
          />
          <AstronautAvatar
            position={[-10.5, terrainHeight(-10.5, 10.5), 10.5]}
            rotationY={-0.6}
            animation="walk"
            customization={meeraCustomization}
            label="SQUAD • MEERA-2"
            isFloating
            isFiring={false}
          />
        </>
      )}

      {/* 5 Stylized Alien Enemies */}
      <AlienEnemies aliens={aliens} />

      {/* Flying Sketchfab Xeno Ravens over Alien Territory & O2 City */}
      {propsReady && (
        <>
          <group position={[18, 6.2, 18]} rotation={[0, -0.7, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="xeno_raven.glb" />
            </Suspense>
          </group>
          <DistanceCull center={[-46, 0, -46]} maxDist={90}>
            <group position={[-46, 8.0, -46]} rotation={[0, 1.1, 0]}>
              <Suspense fallback={null}>
                <GlbModel file="xeno_raven.glb" />
              </Suspense>
            </group>
          </DistanceCull>

          {/* Real Photogrammetry Sketchfab Displays: Space Gun Rack, Tomato, Carrot & Neon Smartcar */}
          <group position={[-16.2, 1.15, -5.0]} rotation={[0, 0.8, 0]} scale={1.8}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_space_gun.glb" />
            </Suspense>
          </group>
          <group position={[16.8, 0.14, -5.5]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_tomato.glb" />
            </Suspense>
          </group>
          <group position={[18.8, 0.14, -5.8]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_carrot.glb" />
            </Suspense>
          </group>
          {/* Fresh Fruit & Vegetable Crates outside Greenhouse */}
          <group position={[14.2, 0.14, -2.5]} rotation={[0, 0.65, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sf_pear_crate.glb" />
            </Suspense>
          </group>
          <group position={[15.5, 0.14, -1.6]} rotation={[0, -0.4, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sf_fruit_mango.glb" />
            </Suspense>
          </group>
          <group position={[-12, 0, 8.5]} rotation={[0, 0.55, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_smartcar.glb" />
            </Suspense>
          </group>
        </>
      )}

      {/* Parked Unlockable Hover Space Bike & Lunar Rover Car */}
      {activeVehicle !== "bike" && (
        <group position={[-6.5, 0, 5.5]} rotation={[0, 0.45, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="lunar_bike.glb" />
          </Suspense>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
            <ringGeometry args={[1.4, 1.65, 32]} />
            <meshBasicMaterial color={bikeUnlocked ? "#22C55E" : "#F59E0B"} transparent opacity={0.8} side={2} />
          </mesh>
          <Html position={[0, 2.0, 0]} center zIndexRange={[10, 0]}>
            <div className={`px-2 py-0.5 rounded border text-[9px] font-display font-bold uppercase whitespace-nowrap pointer-events-none ${bikeUnlocked
              ? "bg-[#052E16]/90 border-[#22C55E] text-[#4ADE80]"
              : "bg-[#111726]/90 border-[#F59E0B] text-[#FCD052]"
              }`}>
              {bikeUnlocked ? "HOVER BIKE • READY (E)" : "BIKE • 1 GATE OR ALIEN"}
            </div>
          </Html>
        </group>
      )}

      {activeVehicle !== "car" && (
        <group position={[6.8, 0, 5.5]} rotation={[0, -0.45, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="lunar_car.glb" />
          </Suspense>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
            <ringGeometry args={[2.1, 2.38, 36]} />
            <meshBasicMaterial color={carUnlocked ? "#22C55E" : "#F59E0B"} transparent opacity={0.8} side={2} />
          </mesh>
          <Html position={[0, 2.25, 0]} center zIndexRange={[10, 0]}>
            <div className={`px-2 py-0.5 rounded border text-[9px] font-display font-bold uppercase whitespace-nowrap pointer-events-none ${carUnlocked
              ? "bg-[#052E16]/90 border-[#22C55E] text-[#4ADE80]"
              : "bg-[#111726]/90 border-[#F59E0B] text-[#FCD052]"
              }`}>
              {carUnlocked ? "LUNAR CAR • READY (E)" : "CAR • 2 GATES OR COOK"}
            </div>
          </Html>
        </group>
      )}

      {/* Local Player Astronaut OR Driven Vehicle */}
      <group ref={playerWrapperRef} position={[0, 0, 2]}>
        {activeVehicle !== "none" && (
          <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.25, 1.72, 32]} />
            <meshBasicMaterial color={vehicleStyle.underglow} transparent opacity={0.85} side={2} />
          </mesh>
        )}
        {activeVehicle === "bike" ? (
          <group position={[0, 0.25, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="lunar_bike.glb" />
            </Suspense>
            <AstronautAvatar
              position={[0, 0.42, -0.15]}
              rotationY={0}
              animation="idle"
              customization={customization}
              label={`${displayName} • BIKE`}
              showCompanionDrone
              isFloating={false}
              isFiring={isFiring}
            />
          </group>
        ) : activeVehicle === "car" ? (
          <group>
            <Suspense fallback={null}>
              <GlbModel file="lunar_car.glb" />
            </Suspense>
            <Html position={[0, 2.35, 0]} center zIndexRange={[10, 0]}>
              <div className="px-2 py-0.5 bg-[#000015]/90 border border-[#FFD400] rounded text-[9px] font-orbitron font-bold uppercase text-[#FFD400] whitespace-nowrap pointer-events-none">
                {displayName} • ROVER
              </div>
            </Html>
          </group>
        ) : activeVehicle === "scooter" ? (
          <group position={[0, 0.14, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sf_delivery_scooter.glb" />
            </Suspense>
            <AstronautAvatar
              position={[0, 0.36, -0.18]}
              rotationY={0}
              animation="idle"
              customization={customization}
              label={`${displayName} • SCOOTER`}
              isFloating={false}
              isFiring={isFiring}
            />
          </group>
        ) : activeVehicle === "drone" ? (
          <group position={[0, 0.4, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sf_delivery_drone.glb" />
            </Suspense>
            <Html position={[0, 2.1, 0]} center zIndexRange={[10, 0]}>
              <div className="px-2 py-0.5 bg-[#082F49]/90 border border-[#38BDF8] rounded text-[9px] font-orbitron font-bold uppercase text-[#7DD3FC] whitespace-nowrap pointer-events-none">
                {displayName} • FLYING DRONE
              </div>
            </Html>
          </group>
        ) : (
          <AstronautAvatar
            position={[0, 0, 0]}
            rotationY={0}
            animation={animState}
            customization={customization}
            label={playerEmote ? `${displayName} • ${playerEmote}` : displayName}
            showCompanionDrone
            isFloating={isPlayerFloating}
            isFiring={isFiring}
          />
        )}
      </group>

      {/* Remote Duo Co-op Players */}
      {remotePlayers.map((rp) => (
        <AstronautAvatar
          key={rp.playerId}
          position={[rp.position.x, rp.position.y, rp.position.z]}
          rotationY={rp.rotationY}
          animation={rp.animation}
          customization={rp.customization}
          label={rp.displayName}
          isFloating={Math.hypot(rp.position.x, rp.position.z + 7) >= 7.5}
        />
      ))}
    </>
  );
}

export const LunarSettlementScene = React.memo(LunarSettlementSceneInner);
