"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getAssetPath } from "@/lib/assetPath";
import type { AlienEnemyState, Vector3Tuple } from "@moon-paati/shared-types";
import {
  AMUSEMENT_PARK_POS,
  HOME_PLOT_POS,
  PET_WORLD_POS,
  generateExpeditionSites,
  getZoneAtPosition,
} from "@moon-paati/game-core";
import { WORLD_COINS, WORLD_INTERACTABLES } from "./LunarSettlementScene";
import { LUNAR_SHOPS } from "./LunarShops3D";
import { O2_CITY_POS } from "./O2City3D";
import { MARS_OUTPOST_POS } from "./MarsDioramaOutpost";
import { VIP_CITY_POS } from "./VipMoonCity3D";
import { MOON_FOREST_POS } from "./MoonForest3D";
import {
  GOLF_CLUB_POS,
  HOVER_ARENA_POS,
  OBSERVATORY_POS,
} from "./MoonGolfAndArena3D";
import {
  CYBER_CITY_POS,
  DOCKSIDE_CITY_POS,
  JAPANESE_TEMPLE_POS,
  PERSIAN_CITY_POS,
} from "./ExpandedCities3D";
import {
  ARCTIC_POS,
  CASTLE_POS,
  CITADEL_POS,
  LIGHTHOUSE_POS,
  MINING_POS,
  NEO_TOKYO_POS,
  SPACEPORT_POS,
  STADIUM_POS,
} from "./MegaCitiesExpansion3D";
import {
  ACROPOLIS_POS,
  BIODOME_POS,
  CARGO_PORT_POS,
  CATHEDRAL_POS,
  NEON_MARKET_POS,
  PYRAMID_POS,
  ROADSIDE_LANDMARKS,
  SKY_ISLAND_POS,
  SOLAR_FARM_POS,
  STEAMPUNK_POS,
  WINDMILL_POS,
} from "./FrontierCities3D";
import {
  MUSIC_STUDIO_POS,
  SPORTS_COMPLEX_POS,
  WATER_PARK_POS,
} from "./Phase9World3D";
import {
  Maximize2,
  Minimize2,
  Plus,
  Minus,
  LocateFixed,
  X,
  List,
  Navigation,
  Search,
} from "lucide-react";

interface MinimapProps {
  playerPos: Vector3Tuple;
  playerRotY: number;
  aliens: AlienEnemyState[];
  activeWaypoint: [number, number, number] | null;
  activeChallenge?: { number: number; title: string; pos: [number, number, number] } | null;
  inventoryMap: Record<string, number>;
  collectedNodeIds?: string[];
  collectedCoinIds?: string[];
  sectorId?: string;
  exploredPct?: number;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectWaypoint?: (pos: [number, number, number] | null, label?: string) => void;
}

type LandmarkTier = "hub" | "district" | "cave";
type MapFilter = "all" | "veg" | "space" | "places";
type DirectoryTab = "all" | "cities" | "parks" | "caves" | "shops";

interface MapLandmark {
  id: string;
  pos: [number, number, number];
  code: string;
  name: string;
  shortName: string;
  color: string;
  tier: LandmarkTier;
  category: Exclude<DirectoryTab, "all" | "shops">;
}

const ITEM_EMOJI: Record<string, string> = {
  starlight_rice: "🌾",
  moon_curry_leaves: "🌿",
  crater_tomato: "🍅",
  crater_onion: "🧅",
  green_chili: "🌶️",
  cooking_oil: "🫙",
  roasted_moon_beans: "🫘",
  cosmic_pepper: "🫑",
  health_kit: "🩹",
};

const METRO_RADIUS = 112;

const FOOTPRINT_RINGS: Array<{
  id: string;
  pos: [number, number, number];
  r: number;
  fill: string;
  stroke: string;
  dashed?: boolean;
}> = [
  { id: "fp_o2", pos: O2_CITY_POS, r: 60, fill: "rgba(56,189,248,0.10)", stroke: "rgba(125,211,252,0.58)" },
  { id: "fp_vip", pos: VIP_CITY_POS, r: 62, fill: "rgba(255,231,28,0.08)", stroke: "rgba(255,231,28,0.52)" },
  { id: "fp_forest", pos: MOON_FOREST_POS, r: 42, fill: "rgba(16,185,129,0.12)", stroke: "rgba(110,231,183,0.52)" },
  { id: "fp_golf", pos: GOLF_CLUB_POS, r: 38, fill: "rgba(34,197,94,0.10)", stroke: "rgba(74,222,128,0.48)" },
  { id: "fp_arena", pos: HOVER_ARENA_POS, r: 42, fill: "rgba(56,189,248,0.08)", stroke: "rgba(56,189,248,0.48)" },
  { id: "fp_park", pos: AMUSEMENT_PARK_POS, r: 36, fill: "rgba(232,121,249,0.09)", stroke: "rgba(245,208,254,0.45)" },
  { id: "fp_pets", pos: PET_WORLD_POS, r: 32, fill: "rgba(244,114,182,0.09)", stroke: "rgba(251,207,232,0.45)" },
  { id: "fp_persian", pos: PERSIAN_CITY_POS, r: 44, fill: "rgba(251,191,36,0.08)", stroke: "rgba(252,211,77,0.45)" },
  { id: "fp_dock", pos: DOCKSIDE_CITY_POS, r: 44, fill: "rgba(56,189,248,0.08)", stroke: "rgba(125,211,252,0.45)" },
  { id: "fp_cyber", pos: CYBER_CITY_POS, r: 46, fill: "rgba(217,70,239,0.09)", stroke: "rgba(245,208,254,0.48)" },
  { id: "fp_temple", pos: JAPANESE_TEMPLE_POS, r: 40, fill: "rgba(248,113,113,0.09)", stroke: "rgba(254,202,202,0.46)" },
  { id: "fp_alien", pos: [340, 0, 0], r: 34, fill: "rgba(244,114,182,0.09)", stroke: "rgba(249,168,212,0.45)", dashed: true },
  { id: "fp_cem", pos: [-340, 0, 0], r: 34, fill: "rgba(148,163,184,0.08)", stroke: "rgba(226,232,240,0.4)", dashed: true },
  { id: "fp_mars", pos: MARS_OUTPOST_POS, r: 36, fill: "rgba(251,146,60,0.10)", stroke: "rgba(253,186,116,0.48)" },
  { id: "fp_neo_tokyo", pos: NEO_TOKYO_POS, r: 48, fill: "rgba(56,189,248,0.10)", stroke: "rgba(125,211,252,0.52)" },
  { id: "fp_citadel", pos: CITADEL_POS, r: 44, fill: "rgba(251,191,36,0.10)", stroke: "rgba(253,230,138,0.52)" },
  { id: "fp_spaceport", pos: SPACEPORT_POS, r: 44, fill: "rgba(249,115,22,0.10)", stroke: "rgba(254,215,170,0.52)" },
  { id: "fp_castle", pos: CASTLE_POS, r: 46, fill: "rgba(167,139,250,0.11)", stroke: "rgba(221,214,254,0.52)" },
  { id: "fp_stadium", pos: STADIUM_POS, r: 44, fill: "rgba(34,211,238,0.10)", stroke: "rgba(165,243,252,0.52)" },
  { id: "fp_mining", pos: MINING_POS, r: 44, fill: "rgba(250,204,21,0.09)", stroke: "rgba(254,240,138,0.5)" },
  { id: "fp_lighthouse", pos: LIGHTHOUSE_POS, r: 38, fill: "rgba(103,232,249,0.10)", stroke: "rgba(207,250,254,0.52)" },
  { id: "fp_arctic", pos: ARCTIC_POS, r: 40, fill: "rgba(147,197,253,0.12)", stroke: "rgba(219,234,254,0.55)" },
  { id: "fp_acropolis", pos: ACROPOLIS_POS, r: 48, fill: "rgba(253,230,138,0.10)", stroke: "rgba(253,230,138,0.52)" },
  { id: "fp_steampunk", pos: STEAMPUNK_POS, r: 36, fill: "rgba(251,146,60,0.10)", stroke: "rgba(253,186,116,0.52)" },
  { id: "fp_sky_island", pos: SKY_ISLAND_POS, r: 42, fill: "rgba(56,189,248,0.11)", stroke: "rgba(186,230,253,0.55)" },
  { id: "fp_pyramid", pos: PYRAMID_POS, r: 46, fill: "rgba(245,158,11,0.11)", stroke: "rgba(253,230,138,0.52)" },
  { id: "fp_cargo_port", pos: CARGO_PORT_POS, r: 46, fill: "rgba(34,211,238,0.10)", stroke: "rgba(207,250,254,0.52)" },
  { id: "fp_solar_farm", pos: SOLAR_FARM_POS, r: 36, fill: "rgba(96,165,250,0.11)", stroke: "rgba(219,234,254,0.52)" },
  { id: "fp_windmill", pos: WINDMILL_POS, r: 36, fill: "rgba(134,239,172,0.11)", stroke: "rgba(220,252,231,0.52)" },
  { id: "fp_biodome", pos: BIODOME_POS, r: 42, fill: "rgba(52,211,153,0.12)", stroke: "rgba(167,243,208,0.55)" },
  { id: "fp_cathedral", pos: CATHEDRAL_POS, r: 48, fill: "rgba(233,213,255,0.10)", stroke: "rgba(243,232,255,0.55)" },
  { id: "fp_neon_market", pos: NEON_MARKET_POS, r: 44, fill: "rgba(244,114,182,0.11)", stroke: "rgba(251,207,232,0.55)" },
];

const LANDMARKS: MapLandmark[] = [
  // Core Hubs (clean labels visible at all zoom levels unless colliding)
  { id: "hub_kitchen", pos: [0, 0, -7], code: "K", name: "PAATI'S KITCHEN", shortName: "Paati's Kitchen", color: "#22C55E", tier: "hub", category: "cities" },
  { id: "hub_o2", pos: O2_CITY_POS, code: "O2", name: "O2 MEGA CITY", shortName: "O2 Mega City", color: "#7DD3FC", tier: "hub", category: "cities" },
  { id: "hub_vip", pos: VIP_CITY_POS, code: "VIP", name: "VIP MOON CITY", shortName: "VIP Moon City", color: "#FFE71C", tier: "hub", category: "cities" },
  { id: "hub_forest", pos: MOON_FOREST_POS, code: "FOR", name: "MOON FOREST & ANIMALS", shortName: "Moon Forest", color: "#6EE7B7", tier: "hub", category: "parks" },
  { id: "hub_mars", pos: MARS_OUTPOST_POS, code: "MARS", name: "MARS DIORAMA", shortName: "Mars Outpost", color: "#FDBA74", tier: "hub", category: "cities" },
  { id: "hub_persian", pos: PERSIAN_CITY_POS, code: "PERS", name: "PERSIAN OASIS CITY", shortName: "Persian Oasis", color: "#FCD34D", tier: "hub", category: "cities" },
  { id: "hub_dock", pos: DOCKSIDE_CITY_POS, code: "DOCK", name: "DOCKSIDE HARBOR", shortName: "Dockside Harbor", color: "#7DD3FC", tier: "hub", category: "cities" },
  { id: "hub_cyber", pos: CYBER_CITY_POS, code: "CYBR", name: "CYBER CITY 2099", shortName: "Cyber City 2099", color: "#F5D0FE", tier: "hub", category: "cities" },
  { id: "hub_temple", pos: JAPANESE_TEMPLE_POS, code: "TPL", name: "JAPANESE TEMPLE", shortName: "Japanese Temple", color: "#FECACA", tier: "hub", category: "cities" },
  { id: "hub_alien_world", pos: [340, 0, 0], code: "ALN", name: "ALIEN WORLD (E)", shortName: "Alien World", color: "#F9A8D4", tier: "hub", category: "parks" },
  { id: "hub_monument", pos: [-340, 0, 0], code: "CEM", name: "STONE MONUMENT (W)", shortName: "Stone Monument", color: "#E2E8F0", tier: "hub", category: "parks" },
  { id: "hub_park", pos: AMUSEMENT_PARK_POS, code: "PARK", name: "AMUSEMENT PARK", shortName: "Amusement Park", color: "#F5D0FE", tier: "hub", category: "parks" },
  { id: "hub_pets", pos: PET_WORLD_POS, code: "PETS", name: "MOON PET WORLD", shortName: "Pet World", color: "#FBCFE8", tier: "hub", category: "parks" },
  { id: "hub_home", pos: HOME_PLOT_POS, code: "HOME", name: "MY MOON HOME", shortName: "My Moon Home", color: "#BAE6FD", tier: "hub", category: "cities" },
  { id: "hub_neo_tokyo", pos: NEO_TOKYO_POS, code: "NEO", name: "NEO-LUNAR METROPOLIS", shortName: "Neo Metropolis", color: "#7DD3FC", tier: "hub", category: "cities" },
  { id: "hub_citadel", pos: CITADEL_POS, code: "CIT", name: "ANCIENT CITADEL RUINS", shortName: "Citadel Ruins", color: "#FDE68A", tier: "hub", category: "cities" },
  { id: "hub_spaceport", pos: SPACEPORT_POS, code: "PORT", name: "LUNAR SPACEPORT", shortName: "Lunar Spaceport", color: "#FED7AA", tier: "hub", category: "cities" },
  { id: "hub_castle", pos: CASTLE_POS, code: "CSTL", name: "SKYHOLD CASTLE", shortName: "Skyhold Castle", color: "#DDD6FE", tier: "hub", category: "cities" },
  { id: "hub_stadium", pos: STADIUM_POS, code: "STAD", name: "STAR DOME STADIUM", shortName: "Star Dome", color: "#A5F3FC", tier: "hub", category: "parks" },
  { id: "hub_mining", pos: MINING_POS, code: "MINE", name: "TITAN MINING OUTPOST", shortName: "Mining Outpost", color: "#FEF08A", tier: "hub", category: "cities" },
  { id: "hub_lighthouse", pos: LIGHTHOUSE_POS, code: "LHSE", name: "LIGHTHOUSE HARBOR", shortName: "Lighthouse", color: "#CFFAFE", tier: "hub", category: "parks" },
  { id: "hub_arctic", pos: ARCTIC_POS, code: "ARCT", name: "ARCTIC RESEARCH BASE", shortName: "Arctic Base", color: "#DBEAFE", tier: "hub", category: "cities" },
  { id: "hub_acropolis", pos: ACROPOLIS_POS, code: "ACRO", name: "ACROPOLIS PARTHENON", shortName: "Acropolis", color: "#FEF3C7", tier: "hub", category: "cities" },
  { id: "hub_steampunk", pos: STEAMPUNK_POS, code: "STMP", name: "STEAMPUNK MANOR", shortName: "Steampunk", color: "#FED7AA", tier: "hub", category: "cities" },
  { id: "hub_sky_island", pos: SKY_ISLAND_POS, code: "CLUD", name: "CLOUD STATION", shortName: "Cloud Station", color: "#BAE6FD", tier: "hub", category: "cities" },
  { id: "hub_pyramid", pos: PYRAMID_POS, code: "PYRM", name: "MAYAN PYRAMID", shortName: "Mayan Pyramid", color: "#FDE68A", tier: "hub", category: "cities" },
  { id: "hub_cargo_port", pos: CARGO_PORT_POS, code: "CRGO", name: "CARGO HARBOR PORT", shortName: "Cargo Port", color: "#CFFAFE", tier: "hub", category: "cities" },
  { id: "hub_solar_farm", pos: SOLAR_FARM_POS, code: "SOLR", name: "SOLAR ENERGY ARRAY", shortName: "Solar Array", color: "#DBEAFE", tier: "hub", category: "cities" },
  { id: "hub_windmill", pos: WINDMILL_POS, code: "WIND", name: "WINDMILL VILLAGE", shortName: "Windmill Town", color: "#DCFCE7", tier: "hub", category: "parks" },
  { id: "hub_biodome", pos: BIODOME_POS, code: "BIOD", name: "GLASS BIODOME", shortName: "Glass Biodome", color: "#A7F3D0", tier: "hub", category: "parks" },
  { id: "hub_cathedral", pos: CATHEDRAL_POS, code: "CATH", name: "ST. ANDREWS CATHEDRAL", shortName: "Cathedral", color: "#F3E8FF", tier: "hub", category: "cities" },
  { id: "hub_neon_market", pos: NEON_MARKET_POS, code: "NMKT", name: "NEON ASIAN MARKET", shortName: "Neon Market", color: "#FBCFE8", tier: "hub", category: "cities" },

  // Districts & Attractions (clean beacon dots when zoomed out, full labels when zoomed in or hovered)
  { id: "dst_greenhouse", pos: [18, 0, -4], code: "G", name: "LUNAR GREENHOUSE", shortName: "Greenhouse", color: "#4ADE80", tier: "district", category: "parks" },
  { id: "dst_lab", pos: [-18, 0, -4], code: "S", name: "SCI-FI LAB", shortName: "Sci-Fi Lab", color: "#38BDF8", tier: "district", category: "cities" },
  { id: "dst_alien_zone", pos: [18, 0, 18], code: "A", name: "ALIEN TERRITORY", shortName: "Alien Zone", color: "#A855F7", tier: "district", category: "parks" },
  { id: "dst_loft", pos: [320, 0, -245], code: "LOFT", name: "COMMAND LOFT (NE)", shortName: "Command Loft", color: "#5EEAD4", tier: "district", category: "cities" },
  { id: "dst_sanctuary", pos: [-295, 0, 285], code: "VEL", name: "MIDNIGHT SANCTUARY", shortName: "Midnight Sanctuary", color: "#E9D5FF", tier: "district", category: "parks" },
  { id: "dst_swamp", pos: [0, 0, 285], code: "SWP", name: "SWAMP CABIN (S)", shortName: "Swamp Cabin", color: "#86EFAC", tier: "district", category: "parks" },
  { id: "dst_cabin", pos: [-185, 0, 195], code: "CAB", name: "WOODEN CABIN", shortName: "Wooden Cabin", color: "#FCD34D", tier: "district", category: "cities" },
  { id: "dst_ruins", pos: [-245, 0, -55], code: "RUN", name: "STREET RUINS (W)", shortName: "Street Ruins", color: "#CBD5E1", tier: "district", category: "cities" },
  { id: "dst_bastet", pos: [185, 0, 195], code: "CAT", name: "BASTET TEMPLE", shortName: "Bastet Temple", color: "#FDE047", tier: "district", category: "parks" },
  { id: "dst_wok", pos: [62, 0, -50], code: "WOK", name: "NIGHT FOOD STALL", shortName: "Night Food Stall", color: "#FDBA74", tier: "district", category: "cities" },
  { id: "dst_golf", pos: GOLF_CLUB_POS, code: "GOLF", name: "LUNAR GOLF CLUB", shortName: "Golf Club", color: "#4ADE80", tier: "district", category: "parks" },
  { id: "dst_arena", pos: HOVER_ARENA_POS, code: "ARENA", name: "HOVER RACE ARENA", shortName: "Hover Arena", color: "#38BDF8", tier: "district", category: "parks" },
  { id: "dst_obs", pos: OBSERVATORY_POS, code: "OBS", name: "CRYSTAL OBSERVATORY", shortName: "Observatory", color: "#E9D5FF", tier: "district", category: "parks" },
  { id: "dst_sports", pos: SPORTS_COMPLEX_POS, code: "SPRT", name: "SPORTS COMPLEX", shortName: "Sports Complex", color: "#FED7AA", tier: "district", category: "parks" },
  { id: "dst_water", pos: WATER_PARK_POS, code: "WATR", name: "LUNAR WATER PARK", shortName: "Water Park", color: "#A5F3FC", tier: "district", category: "parks" },
  { id: "dst_dj", pos: MUSIC_STUDIO_POS, code: "DJ", name: "MUSIC & ART STUDIO", shortName: "Music Studio", color: "#F3E8FF", tier: "district", category: "parks" },
  ...ROADSIDE_LANDMARKS.map((r, idx) => ({
    id: r.id,
    pos: r.pos,
    code: `R${idx + 1}`,
    name: r.name,
    shortName: r.shortName,
    color: r.color,
    tier: "district" as const,
    category: "parks" as const,
  })),

  // Unique-ID Seeded Expedition Caves (fixes duplicate key="CAVE" ghosting bug!)
  ...generateExpeditionSites(2026).map((s, idx) => ({
    id: `cave_${s.id ?? idx}`,
    pos: s.pos as [number, number, number],
    code: `C${idx + 1}`,
    name: s.name.toUpperCase(),
    shortName: s.name,
    color: "#FDE68A",
    tier: "cave" as const,
    category: "caves" as const,
  })),
];

function getCompassDir(dx: number, dz: number): string {
  const ns = dz < -8 ? "N" : dz > 8 ? "S" : "";
  const ew = dx > 8 ? "E" : dx < -8 ? "W" : "";
  return ns + ew || "HERE";
}

interface LabelBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  return !(a.x2 < b.x1 || a.x1 > b.x2 || a.y2 < b.y1 || a.y1 > b.y2);
}

function MinimapInner({
  playerPos,
  playerRotY,
  aliens,
  activeWaypoint,
  activeChallenge = null,
  collectedNodeIds = [],
  collectedCoinIds = [],
  sectorId = "S55",
  exploredPct = 1,
  expanded,
  onToggleExpand,
  onSelectWaypoint,
}: MinimapProps) {
  const [zoom, setZoom] = useState(1);
  const [fullZoom, setFullZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [filter, setFilter] = useState<MapFilter>("all");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dirTab, setDirTab] = useState<DirectoryTab>("all");
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [mounted, setMounted] = useState(false);
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinchRef = useRef<{ dist: number; z: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024 || window.innerHeight < 540;
      setIsMobile(mobile);
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (expanded) {
      setPan({ x: 0, y: 0 });
      setFullZoom(isMobile ? 0.65 : 0.85);
      setHoveredId(null);
      setDrawerOpen(!isMobile);
    }
  }, [expanded, isMobile]);

  const zone = getZoneAtPosition(playerPos.x, playerPos.z);
  const now = Date.now();
  const ingredientNodes = useMemo(
    () =>
      WORLD_INTERACTABLES.filter(
        (t) => t.kind === "ingredient" && t.itemId && !collectedNodeIds.includes(t.id)
      ),
    [collectedNodeIds]
  );
  const visibleCoins = useMemo(
    () => WORLD_COINS.filter((c) => !collectedCoinIds.includes(c.id)),
    [collectedCoinIds]
  );

  const wpDist = activeWaypoint
    ? Math.round(Math.hypot(activeWaypoint[0] - playerPos.x, activeWaypoint[2] - playerPos.z))
    : null;
  const wpDir = activeWaypoint
    ? getCompassDir(activeWaypoint[0] - playerPos.x, activeWaypoint[2] - playerPos.z)
    : null;

  const directoryItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: Array<{
      id: string;
      name: string;
      color: string;
      pos: [number, number, number];
      category: DirectoryTab;
      badge: string;
      dist: number;
      dir: string;
    }> = [];

    for (const lm of LANDMARKS) {
      if (dirTab !== "all" && lm.category !== dirTab) continue;
      if (q && !lm.name.toLowerCase().includes(q) && !lm.shortName.toLowerCase().includes(q)) continue;
      const dx = lm.pos[0] - playerPos.x;
      const dz = lm.pos[2] - playerPos.z;
      list.push({
        id: lm.id,
        name: lm.shortName,
        color: lm.color,
        pos: lm.pos,
        category: lm.category,
        badge: lm.tier === "cave" ? "CAVE" : lm.tier === "hub" ? "HUB" : "AREA",
        dist: Math.round(Math.hypot(dx, dz)),
        dir: getCompassDir(dx, dz),
      });
    }

    if (dirTab === "all" || dirTab === "shops") {
      for (const shop of LUNAR_SHOPS) {
        if (q && !shop.name.toLowerCase().includes(q)) continue;
        const dx = shop.position[0] - playerPos.x;
        const dz = shop.position[2] - playerPos.z;
        list.push({
          id: `shop_${shop.id}`,
          name: shop.name,
          color: shop.accent,
          pos: shop.position,
          category: "shops",
          badge: "SHOP",
          dist: Math.round(Math.hypot(dx, dz)),
          dir: getCompassDir(dx, dz),
        });
      }
    }

    return list.sort((a, b) => a.dist - b.dist);
  }, [dirTab, search, playerPos.x, playerPos.z]);

  // ==========================================================
  // FULL-SCREEN INTERACTIVE MOON ATLAS (Desktop, Tablet & Mobile)
  // ==========================================================
  if (expanded) {
    const mapW = viewport.w;
    const mapH = viewport.h;
    const pxPerMeter = (Math.min(mapW, mapH) / 1840) * fullZoom;

    const toScreen = (wx: number, wz: number) => ({
      x: mapW / 2 + (wx - pan.x) * pxPerMeter,
      y: mapH / 2 + (wz - pan.y) * pxPerMeter,
    });

    const clampPan = (x: number, y: number) => ({
      x: Math.max(-1160, Math.min(1160, x)),
      y: Math.max(-1160, Math.min(1160, y)),
    });

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button, input, [data-atlas-ui]")) return;
      dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const dx = (e.clientX - dragRef.current.x) / pxPerMeter;
      const dy = (e.clientY - dragRef.current.y) / pxPerMeter;
      setPan(clampPan(dragRef.current.px - dx, dragRef.current.py - dy));
    };
    const handlePointerUp = () => {
      dragRef.current = null;
    };
    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("[data-atlas-ui]")) return;
      e.stopPropagation();
      setFullZoom((z) => {
        const next = z * (e.deltaY > 0 ? 0.85 : 1.18);
        return Math.max(0.45, Math.min(6.0, +next.toFixed(2)));
      });
    };
    const handleTouchStart = (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest("[data-atlas-ui]")) return;
      if (e.touches.length === 2) {
        dragRef.current = null;
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchRef.current = { dist: d, z: fullZoom };
      }
    };
    const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = d / Math.max(10, pinchRef.current.dist);
        setFullZoom(Math.max(0.45, Math.min(6.0, +(pinchRef.current.z * ratio).toFixed(2))));
      }
    };
    const handleTouchEnd = () => {
      pinchRef.current = null;
    };

    const originPt = toScreen(0, 0);
    const playerPt = toScreen(playerPos.x, playerPos.z);
    const wpPt = activeWaypoint ? toScreen(activeWaypoint[0], activeWaypoint[2]) : null;
    const showPlaces = filter === "all" || filter === "places";
    const showVeg = filter === "all" || filter === "veg";
    const showSpace = filter === "all" || filter === "space";
    const expandProduceIcons = fullZoom >= 1.45 || filter === "veg" || filter === "space";

    // Greedy non-overlapping label placement so labels NEVER pile up or collide
    const placedBoxes: LabelBox[] = [];
    const safeRight = drawerOpen && !isMobile ? mapW - 296 : mapW - 64;
    const visibleLabelIds = new Map<string, { dx: number; dy: number }>();

    const isWaypointPos = (pos: [number, number, number]) =>
      Boolean(
        activeWaypoint &&
          Math.abs(activeWaypoint[0] - pos[0]) < 1.5 &&
          Math.abs(activeWaypoint[2] - pos[2]) < 1.5
      );

    if (showPlaces) {
      type Candidate = {
        key: string;
        px: number;
        py: number;
        label: string;
        priority: number;
        alwaysAttempt: boolean;
      };
      const candidates: Candidate[] = [];

      for (const lm of LANDMARKS) {
        const pt = toScreen(lm.pos[0], lm.pos[2]);
        if (pt.x < 18 || pt.x > safeRight || pt.y < 60 || pt.y > mapH - 60) continue;
        const isHov = hoveredId === lm.id;
        const isWp = isWaypointPos(lm.pos);
        const allowByZoom =
          isHov ||
          isWp ||
          lm.tier === "hub" ||
          (lm.tier === "cave" && fullZoom >= 1.2) ||
          (lm.tier === "district" && fullZoom >= 1.35);
        if (!allowByZoom) continue;
        candidates.push({
          key: lm.id,
          px: pt.x,
          py: pt.y,
          label: lm.shortName,
          priority: isHov ? 100 : isWp ? 90 : lm.tier === "hub" ? 60 : lm.tier === "district" ? 40 : 30,
          alwaysAttempt: isHov || isWp,
        });
      }

      for (const shop of LUNAR_SHOPS) {
        const key = `shop_${shop.id}`;
        const pt = toScreen(shop.position[0], shop.position[2]);
        if (pt.x < 18 || pt.x > safeRight || pt.y < 60 || pt.y > mapH - 60) continue;
        const isHov = hoveredId === key;
        const isWp = isWaypointPos(shop.position);
        if (!isHov && !isWp && fullZoom < 1.35) continue;
        candidates.push({
          key,
          px: pt.x,
          py: pt.y,
          label: shop.name,
          priority: isHov ? 100 : isWp ? 90 : 35,
          alwaysAttempt: isHov || isWp,
        });
      }

      candidates.sort((a, b) => b.priority - a.priority);

      const offsets: Array<[number, number]> = [
        [0, -18],
        [0, 18],
        [10, -18],
        [-10, -18],
        [14, 0],
        [-14, 0],
        [0, -32],
        [0, 32],
      ];

      for (const c of candidates) {
        const estW = Math.min(168, c.label.length * 6.8 + 20);
        const estH = 22;
        let placed = false;

        for (const [ox, oy] of offsets) {
          const cx = c.px + ox;
          const cy = c.py + oy;
          const box: LabelBox = {
            x1: cx - estW / 2 - 4,
            y1: cy - estH / 2 - 2,
            x2: cx + estW / 2 + 4,
            y2: cy + estH / 2 + 2,
          };
          if (box.x1 < 10 || box.x2 > safeRight || box.y1 < 58 || box.y2 > mapH - 54) continue;
          if (!placedBoxes.some((b) => boxesOverlap(b, box))) {
            placedBoxes.push(box);
            visibleLabelIds.set(c.key, { dx: ox, dy: oy });
            placed = true;
            break;
          }
        }

        if (!placed && c.alwaysAttempt) {
          visibleLabelIds.set(c.key, { dx: 0, dy: -20 });
        }
      }
    }

    const fullMapOverlay = (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Full-screen Moon and Space Satellite Atlas"
        className="fixed inset-0 z-[9999] bg-[#070b12] select-none touch-none overflow-hidden cursor-grab active:cursor-grabbing pointer-events-auto"
        style={{
          backgroundImage: `radial-gradient(circle at center, rgba(15,23,42,0.35), rgba(3,6,14,0.92)), url(${getAssetPath("/images/user_moon_surface.jpg")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Tactical Cartography SVG Layer */}
        <svg width={mapW} height={mapH} className="block absolute inset-0 pointer-events-none">
          <defs>
            <radialGradient id="atlasAtmosphere" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="rgba(30,58,138,0.22)" />
              <stop offset="55%" stopColor="rgba(15,23,42,0.14)" />
              <stop offset="100%" stopColor="rgba(3,6,14,0)" />
            </radialGradient>
          </defs>

          <circle
            cx={originPt.x}
            cy={originPt.y}
            r={Math.max(40, 1240 * pxPerMeter)}
            fill="url(#atlasAtmosphere)"
          />

          {/* Subtle Cartesian Grid */}
          {[-1200, -900, -600, -300, 0, 300, 600, 900, 1200].map((v) => {
            const hx = toScreen(v, 0).x;
            const hy = toScreen(0, v).y;
            const isAxis = v === 0;
            return (
              <g key={v}>
                <line
                  x1={hx}
                  y1={0}
                  x2={hx}
                  y2={mapH}
                  stroke={isAxis ? "rgba(56,189,248,0.20)" : "rgba(148,163,184,0.07)"}
                  strokeWidth={isAxis ? 1.2 : 1}
                />
                <line
                  x1={0}
                  y1={hy}
                  x2={mapW}
                  y2={hy}
                  stroke={isAxis ? "rgba(56,189,248,0.20)" : "rgba(148,163,184,0.07)"}
                  strokeWidth={isAxis ? 1.2 : 1}
                />
              </g>
            );
          })}

          {/* Concentric Range Rings */}
          {[300, 600, 900, 1185].map((radius) => {
            const rPx = radius * pxPerMeter;
            const isBoundary = radius === 1185;
            return (
              <g key={radius}>
                <circle
                  cx={originPt.x}
                  cy={originPt.y}
                  r={rPx}
                  fill="none"
                  stroke={isBoundary ? "rgba(125,211,252,0.38)" : "rgba(148,163,184,0.12)"}
                  strokeWidth={isBoundary ? 1.8 : 1}
                  strokeDasharray={isBoundary ? "10 8" : "3 6"}
                />
                {rPx > 60 && (
                  <text
                    x={originPt.x + 6}
                    y={originPt.y - rPx + 12}
                    fill={isBoundary ? "rgba(125,211,252,0.68)" : "rgba(148,163,184,0.42)"}
                    fontSize="9"
                    fontFamily="ui-monospace, SFMono-Regular, monospace"
                    letterSpacing="0.08em"
                  >
                    {isBoundary ? "LUNAR BOUNDARY • 1200M" : `${radius}M`}
                  </text>
                )}
              </g>
            );
          })}

          {/* Elevated Cyan Lunar Metro Express Loop (r=112m) */}
          <circle
            cx={originPt.x}
            cy={originPt.y}
            r={METRO_RADIUS * pxPerMeter}
            fill="none"
            stroke="rgba(56,189,248,0.52)"
            strokeWidth={Math.max(1.5, 2.5 * Math.min(1.5, fullZoom))}
            strokeDasharray="6 4"
          />

          {/* Accurate City, District & Biome Footprint Rings */}
          {FOOTPRINT_RINGS.map((fp) => {
            const pt = toScreen(fp.pos[0], fp.pos[2]);
            return (
              <circle
                key={fp.id}
                cx={pt.x}
                cy={pt.y}
                r={fp.r * pxPerMeter}
                fill={fp.fill}
                stroke={fp.stroke}
                strokeWidth="1.4"
                strokeDasharray={fp.dashed ? "5 4" : undefined}
              />
            );
          })}

          {/* Active Route Guidance Line */}
          {wpPt && (
            <>
              <line
                x1={playerPt.x}
                y1={playerPt.y}
                x2={wpPt.x}
                y2={wpPt.y}
                stroke="rgba(255,231,28,0.9)"
                strokeWidth="2.2"
                strokeDasharray="7 5"
              />
              <circle
                cx={wpPt.x}
                cy={wpPt.y}
                r="14"
                fill="rgba(255,231,28,0.12)"
                stroke="#FFE71C"
                strokeWidth="2"
              />
            </>
          )}

          {/* Uncollected Gold Coins (tiny subtle dots so map stays crisp) */}
          {visibleCoins.map((coin) => {
            const pt = toScreen(coin.position[0], coin.position[2]);
            if (pt.x < -10 || pt.x > mapW + 10 || pt.y < -10 || pt.y > mapH + 10) return null;
            return (
              <circle
                key={coin.id}
                cx={pt.x}
                cy={pt.y}
                r={fullZoom >= 1.5 ? 3.5 : 2.2}
                fill="#FFD400"
                opacity="0.78"
              />
            );
          })}

          {/* Discovered Alien Threats */}
          {aliens.map((a) => {
            if (!a.discovered || a.defeatedUntil > now) return null;
            const pt = toScreen(a.position.x, a.position.z);
            return (
              <circle
                key={a.id}
                cx={pt.x}
                cy={pt.y}
                r="5.5"
                fill="#EF4444"
                stroke="#FFFFFF"
                strokeWidth="1.5"
              />
            );
          })}

          {/* Cardinal Compass Markers */}
          {[
            { label: "N", x: originPt.x, y: originPt.y - 1185 * pxPerMeter - 12 },
            { label: "S", x: originPt.x, y: originPt.y + 1185 * pxPerMeter + 20 },
            { label: "W", x: originPt.x - 1185 * pxPerMeter - 16, y: originPt.y + 4 },
            { label: "E", x: originPt.x + 1185 * pxPerMeter + 16, y: originPt.y + 4 },
          ].map((c) => (
            <text
              key={c.label}
              x={c.x}
              y={c.y}
              textAnchor="middle"
              fill="rgba(186,230,253,0.75)"
              fontSize="12"
              fontWeight="700"
              letterSpacing="0.16em"
            >
              {c.label}
            </text>
          ))}

          {/* Player Arrow Chevron */}
          <g transform={`translate(${playerPt.x}, ${playerPt.y}) rotate(${(-playerRotY * 180) / Math.PI + 180})`}>
            <circle cx="0" cy="0" r="11" fill="rgba(56,189,248,0.18)" stroke="rgba(56,189,248,0.55)" strokeWidth="1" />
            <polygon points="0,-10 7,8 0,3.8 -7,8" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.6" />
          </g>
        </svg>

        {/* Produce & Space Ingredient Pins (sleek micro-dots zoomed out, crisp emoji badges zoomed in or filtered) */}
        {ingredientNodes.map((node) => {
          const isSpace = node.position[1] > 1.5;
          if (isSpace && !showSpace) return null;
          if (!isSpace && !showVeg) return null;
          const pt = toScreen(node.position[0], node.position[2]);
          if (pt.x < -30 || pt.x > mapW + 30 || pt.y < -30 || pt.y > mapH + 30) return null;
          const emoji = ITEM_EMOJI[node.itemId!] ?? "✨";
          const isHov = hoveredId === `ing_${node.id}`;

          return (
            <button
              key={node.id}
              type="button"
              aria-label={node.label}
              title={node.label}
              onMouseEnter={() => setHoveredId(`ing_${node.id}`)}
              onMouseLeave={() => setHoveredId((prev) => (prev === `ing_${node.id}` ? null : prev))}
              onClick={() => {
                onSelectWaypoint?.(node.position, node.label);
                onToggleExpand();
              }}
              style={{ left: pt.x, top: pt.y }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                expandProduceIcons || isHov
                  ? isSpace
                    ? "w-6 h-6 bg-[#0C4A6E]/90 border border-[#38BDF8] shadow-lg scale-105 z-10"
                    : "w-5 h-5 sm:w-6 sm:h-6 bg-[#FEF08A]/90 border border-[#070B14] shadow-lg scale-105 z-10"
                  : isSpace
                    ? "w-2.5 h-2.5 bg-[#38BDF8] border border-[#040711] opacity-85 hover:scale-150"
                    : "w-2.5 h-2.5 bg-[#FACC15] border border-[#040711] opacity-85 hover:scale-150"
              }`}
            >
              {(expandProduceIcons || isHov) && (
                <span className="text-[11px] leading-none">{emoji}</span>
              )}
            </button>
          );
        })}

        {/* Sleek Beacon Pins + Non-Overlapping Glass Labels */}
        {activeChallenge && (() => {
          const cpt = toScreen(activeChallenge.pos[0], activeChallenge.pos[2]);
          if (cpt.x < -60 || cpt.x > mapW + 60 || cpt.y < -60 || cpt.y > mapH + 60) return null;
          return (
            <button
              type="button"
              onClick={() => {
                onSelectWaypoint?.(activeChallenge.pos, `CH #${activeChallenge.number}: ${activeChallenge.title}`);
                onToggleExpand();
              }}
              style={{
                left: 0,
                top: 0,
                transform: `translate3d(${Math.round(cpt.x)}px, ${Math.round(cpt.y)}px, 0) translate(-50%, -50%)`,
                willChange: "transform",
              }}
              className="absolute z-40 flex flex-col items-center cursor-pointer bg-transparent border-0"
            >
              <span className="w-6 h-6 rounded-full border-2 border-[#FACC15] bg-[#FACC15]/25 shadow-[0_0_16px_rgba(250,204,21,0.9)] flex items-center justify-center text-[9px] font-black text-[#FACC15]">
                {activeChallenge.number}
              </span>
              <span className="mt-0.5 text-[8px] font-bold uppercase tracking-wider text-[#FACC15] whitespace-nowrap" style={{ textShadow: "0 1px 4px #000" }}>
                CH #{activeChallenge.number}
              </span>
            </button>
          );
        })()}
        {showPlaces &&
          LANDMARKS.map((lm) => {
            const pt = toScreen(lm.pos[0], lm.pos[2]);
            if (pt.x < -40 || pt.x > mapW + 40 || pt.y < -40 || pt.y > mapH + 40) return null;
            const isHov = hoveredId === lm.id;
            const isWp = isWaypointPos(lm.pos);
            const labelOffset = visibleLabelIds.get(lm.id);
            const dist = Math.round(Math.hypot(lm.pos[0] - playerPos.x, lm.pos[2] - playerPos.z));
            const dir = getCompassDir(lm.pos[0] - playerPos.x, lm.pos[2] - playerPos.z);

            return (
              <React.Fragment key={lm.id}>
                {/* Beacon Marker */}
                <button
                  type="button"
                  aria-label={`${lm.shortName} (${dist}m ${dir})`}
                  onMouseEnter={() => setHoveredId(lm.id)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === lm.id ? null : prev))}
                  onClick={() => {
                    onSelectWaypoint?.(lm.pos, lm.name);
                    onToggleExpand();
                  }}
                  style={{
                    left: 0,
                    top: 0,
                    transform: `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -50%)`,
                    willChange: "transform",
                  }}
                  className={`absolute flex items-center justify-center cursor-pointer ${
                    isHov || isWp ? "z-30" : lm.tier === "hub" ? "z-20" : "z-10"
                  }`}
                >
                  {lm.tier === "cave" ? (
                    <span
                      className="w-2.5 h-2.5 rotate-45 rounded-[2px] border border-[#03060E] shadow-[0_0_8px_rgba(253,230,138,0.65)]"
                      style={{ backgroundColor: lm.color }}
                    />
                  ) : (
                    <span
                      className={`rounded-full border border-[#03060E] shadow-md ${
                        lm.tier === "hub" ? "w-3.5 h-3.5" : "w-2.5 h-2.5"
                      }`}
                      style={{
                        backgroundColor: lm.color,
                        boxShadow: `0 0 ${isHov || isWp ? 14 : 8}px ${lm.color}99`,
                      }}
                    />
                  )}
                </button>

                {/* Non-overlapping Glass Label */}
                {labelOffset && (
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(lm.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === lm.id ? null : prev))}
                    onClick={() => {
                      onSelectWaypoint?.(lm.pos, lm.name);
                      onToggleExpand();
                    }}
                    style={{
                      left: 0,
                      top: 0,
                      transform: `translate3d(${Math.round(pt.x + labelOffset.dx)}px, ${Math.round(pt.y + labelOffset.dy)}px, 0) translate(-50%, -50%)`,
                      willChange: "transform",
                      textShadow: "0 1px 4px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9)",
                    }}
                    className={`absolute px-0.5 py-0 whitespace-nowrap cursor-pointer bg-transparent border-0 ${
                      isHov || isWp ? "z-40" : lm.tier === "hub" ? "z-20" : "z-10"
                    }`}
                  >
                    <span
                      className={`font-display uppercase tracking-wider leading-none ${
                        lm.tier === "hub"
                          ? "text-[8px] sm:text-[9px] font-bold"
                          : "text-[7px] sm:text-[8px] font-semibold"
                      }`}
                      style={{ color: isHov || isWp ? "#FFFFFF" : lm.color }}
                    >
                      {lm.shortName}
                    </span>
                    {isHov && (
                      <span className="ml-1.5 text-[9px] font-mono text-white/70">
                        {dist}m {dir}
                      </span>
                    )}
                  </button>
                )}
              </React.Fragment>
            );
          })}

        {/* 6 Distant Shops */}
        {showPlaces &&
          LUNAR_SHOPS.map((shop) => {
            const key = `shop_${shop.id}`;
            const pt = toScreen(shop.position[0], shop.position[2]);
            if (pt.x < -30 || pt.x > mapW + 30 || pt.y < -30 || pt.y > mapH + 30) return null;
            const isHov = hoveredId === key;
            const isWp = isWaypointPos(shop.position);
            const labelOffset = visibleLabelIds.get(key);
            const dist = Math.round(
              Math.hypot(shop.position[0] - playerPos.x, shop.position[2] - playerPos.z)
            );
            const dir = getCompassDir(shop.position[0] - playerPos.x, shop.position[2] - playerPos.z);

            return (
              <React.Fragment key={key}>
                <button
                  type="button"
                  aria-label={`${shop.name} shop (${dist}m ${dir})`}
                  onMouseEnter={() => setHoveredId(key)}
                  onMouseLeave={() => setHoveredId((prev) => (prev === key ? null : prev))}
                  onClick={() => {
                    onSelectWaypoint?.(shop.position, shop.name);
                    onToggleExpand();
                  }}
                  style={{ left: pt.x, top: pt.y, backgroundColor: shop.accent }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-[3px] border border-[#03060E] shadow-md transition-transform cursor-pointer ${
                    isHov || isWp ? "z-30 scale-125" : "z-10 hover:scale-125"
                  }`}
                />
                {labelOffset && (
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredId(key)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === key ? null : prev))}
                    onClick={() => {
                      onSelectWaypoint?.(shop.position, shop.name);
                      onToggleExpand();
                    }}
                    style={{
                      left: pt.x + labelOffset.dx,
                      top: pt.y + labelOffset.dy,
                      textShadow: "0 1px 4px rgba(0,0,0,0.95), 0 0 8px rgba(0,0,0,0.9)",
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 px-0.5 py-0 whitespace-nowrap text-[7px] sm:text-[8px] font-display font-semibold uppercase tracking-wider cursor-pointer z-20 bg-transparent border-0"
                  >
                    <span style={{ color: shop.accent }}>{shop.name}</span>
                    {isHov && (
                      <span className="ml-1 font-mono text-white/70">
                        {dist}m {dir}
                      </span>
                    )}
                  </button>
                )}
              </React.Fragment>
            );
          })}

        {/* Top Bar: Title, Filter Pills, Places Toggle & Close */}
        <div
          data-atlas-ui
          className="fixed top-3 left-3 right-3 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2.5 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
            <div className="flex flex-col leading-tight">
              <span className="font-display font-extrabold uppercase text-xs sm:text-sm tracking-wider text-white">
                LUNAR ATLAS
              </span>
              <span className="hidden sm:inline text-[9px] font-mono uppercase text-white/55 tracking-wider">
                100 KM × 100 KM • {sectorId} ({exploredPct}%) • Drag / Scroll / Pinch • Click any beacon
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl p-1 shadow-2xl">
            {[
              { id: "all" as const, label: "ALL" },
              { id: "places" as const, label: "PLACES" },
              { id: "veg" as const, label: "VEG & FRUIT" },
              { id: "space" as const, label: "SPACE" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] uppercase tracking-wider transition-colors ${
                  filter === f.id
                    ? "bg-[#FFE71C] text-black"
                    : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Toggle places directory"
              onClick={() => setDrawerOpen((o) => !o)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-display font-bold text-[11px] uppercase border backdrop-blur-md shadow-2xl transition-colors ${
                drawerOpen
                  ? "bg-[#38BDF8] text-black border-[#38BDF8]"
                  : "bg-[#050914]/90 text-white border-white/20 hover:border-[#38BDF8]"
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Places</span>
            </button>

            <button
              type="button"
              aria-label="Close full-screen map"
              onClick={onToggleExpand}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-display font-bold text-[11px] uppercase border border-white/25 shadow-2xl transition-colors"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Collapsible Right-Side Quick-Jump Directory Drawer */}
        {drawerOpen && (
          <aside
            data-atlas-ui
            className="fixed top-16 right-3 bottom-16 w-[264px] max-w-[82vw] z-40 flex flex-col rounded-2xl bg-[#050914]/90 backdrop-blur-lg border border-white/15 shadow-2xl overflow-hidden pointer-events-auto"
          >
            <div className="p-2.5 border-b border-white/10 flex flex-col gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/45 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Find city, cave, shop..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                {[
                  { id: "all" as const, label: "All" },
                  { id: "cities" as const, label: "Cities" },
                  { id: "parks" as const, label: "Parks" },
                  { id: "caves" as const, label: "Caves" },
                  { id: "shops" as const, label: "Shops" },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDirTab(t.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-display font-bold uppercase whitespace-nowrap transition-colors ${
                      dirTab === t.id
                        ? "bg-[#38BDF8] text-black"
                        : "bg-white/5 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain p-1.5 space-y-1">
              {directoryItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-white/10 transition-colors group"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setPan(clampPan(item.pos[0], item.pos[2]));
                      setFullZoom((z) => Math.max(z, 1.8));
                      setHoveredId(item.id);
                    }}
                    className="flex-1 flex items-center gap-2 text-left min-w-0"
                  >
                    <span
                      className={`shrink-0 ${
                        item.badge === "CAVE"
                          ? "w-2 h-2 rotate-45 rounded-[1px]"
                          : item.badge === "SHOP"
                            ? "w-2.5 h-2.5 rounded-[3px]"
                            : "w-2.5 h-2.5 rounded-full"
                      }`}
                      style={{ backgroundColor: item.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-white truncate">
                        {item.name}
                      </div>
                      <div className="text-[9px] font-mono text-white/50">
                        {item.badge} • {item.dist}m {item.dir}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    aria-label={`Set waypoint to ${item.name}`}
                    onClick={() => {
                      onSelectWaypoint?.(item.pos, item.name.toUpperCase());
                      onToggleExpand();
                    }}
                    className="p-1.5 rounded-md bg-white/5 text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors shrink-0"
                  >
                    <Navigation className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {directoryItems.length === 0 && (
                <div className="py-6 text-center text-xs text-white/45">
                  No matching places found
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Bottom-Right Zoom & Recenter Controls */}
        <div
          data-atlas-ui
          className={`fixed bottom-4 z-50 flex flex-col gap-1.5 transition-all ${
            drawerOpen && !isMobile ? "right-[280px]" : "right-4"
          }`}
        >
          <button
            type="button"
            aria-label="Center on player"
            title="Center on player"
            onClick={() => setPan(clampPan(playerPos.x, playerPos.z))}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-[#38BDF8]/70 text-[#38BDF8] flex items-center justify-center shadow-xl hover:bg-[#38BDF8] hover:text-black transition-colors"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Fit entire moon"
            title="Reset overview"
            onClick={() => {
              setPan({ x: 0, y: 0 });
              setFullZoom(isMobile ? 0.65 : 0.85);
            }}
            className="px-2 py-1 rounded-lg bg-[#050914]/90 backdrop-blur-md border border-white/20 text-[9px] font-display font-bold uppercase text-white/80 hover:text-white hover:border-white/50 shadow-xl"
          >
            FIT
          </button>
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setFullZoom((z) => Math.min(6.0, +(z * 1.28).toFixed(2)))}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <div className="px-1.5 py-0.5 rounded-md bg-[#050914]/90 border border-white/15 text-center font-mono text-[10px] font-bold text-[#FFE71C]">
            {fullZoom.toFixed(1)}×
          </div>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setFullZoom((z) => Math.max(0.45, +(z * 0.78).toFixed(2)))}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom-Left Sleek Legend */}
        <div
          data-atlas-ui
          className="fixed bottom-4 left-4 z-50 flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 text-[10px] font-mono uppercase text-white/80 shadow-xl max-w-[72vw]"
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#FACC15]" /> Veg/Fruit
          </span>
          <span className="inline-flex items-center gap-1 text-[#7DD3FC]">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> Space
          </span>
          <span className="inline-flex items-center gap-1 text-[#FDE68A]">
            <span className="w-2 h-2 rotate-45 bg-[#FDE68A] inline-block" /> Caves
          </span>
          <span className="inline-flex items-center gap-1 text-[#38BDF8]">
            <span className="w-3 border-t-2 border-dashed border-[#38BDF8] inline-block" /> Metro
          </span>
          <span className="text-[#FFE71C] font-bold">
            {wpDist !== null && wpDir ? `WP: ${wpDist}M ${wpDir}` : zone.label}
          </span>
        </div>
      </div>
    );

    return mounted ? createPortal(fullMapOverlay, document.body) : null;
  }

  // ==========================================================
  // COMPACT CORNER RADAR MINIMAP
  // ==========================================================
  const size = isMobile ? 112 : 196;
  const scale = (isMobile ? 0.56 : 1.02) * zoom;
  const toMap = (wx: number, wz: number) => ({
    x: size / 2 + (wx - playerPos.x) * scale,
    y: size / 2 + (wz - playerPos.z) * scale,
  });
  const wp = activeWaypoint ? toMap(activeWaypoint[0], activeWaypoint[2]) : null;
  const originRadar = toMap(0, 0);

  return (
    <div className="pointer-events-auto select-none flex flex-col gap-1">
      <div
        className="relative rounded-xl overflow-hidden border-2 border-[#BDD6E6]/45 bg-[#050914]/90 backdrop-blur-sm shadow-[0_8px_28px_rgba(0,0,0,0.75)]"
        style={{ width: size, height: size }}
      >
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-10 px-1.5 bg-[#050914]/90 border border-[#BDD6E6]/35 rounded text-[9px] font-display font-bold text-[#F4EFE6]">
          N
        </div>
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          S
        </div>
        <div className="absolute left-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          W
        </div>
        <div className="absolute right-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          E
        </div>

        {/* Corner Map Controls */}
        <div className="absolute top-1.5 right-1.5 z-10 flex flex-col gap-1">
          <button
            type="button"
            aria-label="Toggle map size"
            onClick={onToggleExpand}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#FFE71C]/60 flex items-center justify-center text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Minus className="w-3 h-3" />
          </button>
        </div>

        <svg width={size} height={size} className="block cursor-pointer" onClick={onToggleExpand}>
          {/* Radar Range Rings */}
          <circle cx={size / 2} cy={size / 2} r={size * 0.24} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
          <circle cx={size / 2} cy={size / 2} r={size * 0.42} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />

          {/* Metro Express Loop */}
          <circle
            cx={originRadar.x}
            cy={originRadar.y}
            r={METRO_RADIUS * scale}
            fill="none"
            stroke="rgba(56,189,248,0.38)"
            strokeWidth="1.2"
            strokeDasharray="3 2"
          />

          {/* Cross-roads */}
          <line x1={toMap(-50, -4).x} y1={toMap(-50, -4).y} x2={toMap(50, -4).x} y2={toMap(50, -4).y} stroke="#1E293B" strokeWidth={3.5 * zoom} />
          <line x1={toMap(0, -48).x} y1={toMap(0, -48).y} x2={toMap(0, 48).x} y2={toMap(0, 48).y} stroke="#1E293B" strokeWidth={3.5 * zoom} />

          {/* Route Line */}
          {wp && (
            <line x1={size / 2} y1={size / 2} x2={wp.x} y2={wp.y} stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="4 3" />
          )}

          {/* Shops */}
          {LUNAR_SHOPS.map((shop) => {
            const pt = toMap(shop.position[0], shop.position[2]);
            return (
              <rect
                key={shop.id}
                x={pt.x - 3.5}
                y={pt.y - 3.5}
                width="7"
                height="7"
                rx="1.5"
                fill={shop.accent}
                stroke="#050914"
                strokeWidth="0.9"
              />
            );
          })}

          {/* Major Landmarks & Caves (unique key=lm.id!) */}
          {LANDMARKS.map((lm) => {
            const pt = toMap(lm.pos[0], lm.pos[2]);
            if (lm.tier === "cave") {
              return (
                <rect
                  key={lm.id}
                  x={pt.x - 2.6}
                  y={pt.y - 2.6}
                  width="5.2"
                  height="5.2"
                  fill={lm.color}
                  stroke="#050914"
                  strokeWidth="0.8"
                  transform={`rotate(45 ${pt.x} ${pt.y})`}
                />
              );
            }
            return (
              <circle
                key={lm.id}
                cx={pt.x}
                cy={pt.y}
                r={lm.tier === "hub" ? 4.2 : 2.8}
                fill={lm.color}
                stroke="#050914"
                strokeWidth="0.9"
              />
            );
          })}

          {/* Surface (yellow) & Space (cyan) Uncollected Ingredient Dots */}
          {ingredientNodes.map((node) => {
            const pt = toMap(node.position[0], node.position[2]);
            const isSpace = node.position[1] > 1.5;
            return (
              <circle
                key={node.id}
                cx={pt.x}
                cy={pt.y}
                r={isSpace ? 2.8 : 2.3}
                fill={isSpace ? "#38BDF8" : "#FBBF24"}
                stroke="#050914"
                strokeWidth="0.6"
              />
            );
          })}

          {/* Discovered Alien Blips */}
          {aliens.map((a) => {
            if (!a.discovered || a.defeatedUntil > now) return null;
            const pt = toMap(a.position.x, a.position.z);
            return <circle key={a.id} cx={pt.x} cy={pt.y} r="3.4" fill="#E40712" stroke="#fff" strokeWidth="0.9" />;
          })}

          {wp && <circle cx={wp.x} cy={wp.y} r="7" fill="none" stroke="#FBBF24" strokeWidth="1.6" />}

          {/* Active Sequential Challenge (#1–#100) Pulsing Beacon */}
          {activeChallenge && (() => {
            const cpt = toMap(activeChallenge.pos[0], activeChallenge.pos[2]);
            return (
              <g key={`ch_${activeChallenge.number}`}>
                <circle cx={cpt.x} cy={cpt.y} r="8" fill="none" stroke="#FACC15" strokeWidth="1.8" strokeDasharray="3 2" />
                <circle cx={cpt.x} cy={cpt.y} r="3.4" fill="#FACC15" stroke="#050914" strokeWidth="1" />
              </g>
            );
          })()}

          {/* Player Direction Chevron */}
          <g transform={`translate(${size / 2}, ${size / 2}) rotate(${(-playerRotY * 180) / Math.PI + 180})`}>
            <polygon points="0,-6.5 4.5,5.5 0,2.5 -4.5,5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        </svg>

        <div className="absolute bottom-0 left-0 right-0 bg-[#050914]/90 px-2 py-0.5 text-[8px] sm:text-[9px] font-condensed uppercase tracking-wider text-[#BDD6E6] text-center border-t border-[#BDD6E6]/20 truncate">
          {wpDist !== null && wpDir ? `${sectorId} • ${zone.label} • ${wpDist}m ${wpDir}` : `${sectorId} • ${zone.label}`}
        </div>
      </div>
    </div>
  );
}

export const Minimap = React.memo(MinimapInner);
