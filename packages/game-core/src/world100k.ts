export const MOON_RADIUS_METERS = 1_737_400;
export const WORLD_100K_SIZE_METERS = 100_000;
export const WORLD_100K_HALF_METERS = WORLD_100K_SIZE_METERS / 2;
export const SECTOR_GRID_COUNT = 10; // 10 x 10 = 100 sectors
export const SECTOR_SIZE_METERS = WORLD_100K_SIZE_METERS / SECTOR_GRID_COUNT; // 10,000m (10 km)

export type EcosystemFsmState =
  | "IDLE"
  | "PATROL"
  | "INVESTIGATE"
  | "SEARCH"
  | "CHASE"
  | "ATTACK"
  | "DEFEND"
  | "DODGE"
  | "STUNNED"
  | "RETREAT"
  | "FLEE"
  | "GUARD"
  | "SLEEP"
  | "DEFEATED";

export type WeatherPhenomenon =
  | "clear_vacuum"
  | "lunar_dust_storm"
  | "meteor_shower"
  | "solar_flare"
  | "crystal_fog"
  | "ice_storm"
  | "alien_electrical_storm"
  | "geothermal_vent";

export interface SectorInfo {
  id: string; // S00..S99
  row: number;
  col: number;
  centerX: number; // meters relative to world center [-45000..45000]
  centerZ: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  elevationSeed: number;
  biome: string;
  regionId?: string;
}

export interface MajorRegionDef {
  id: string;
  number: number;
  name: string;
  sectorId: string;
  biome: string;
  accent: string;
  danger: "Safe" | "Easy" | "Medium" | "Hard" | "Expert" | "Legendary";
  summary: string;
  activities: string[];
  weather: WeatherPhenomenon;
}

export interface EcosystemSpeciesDef {
  id: string;
  name: string;
  hostile: boolean;
  personality: "aggressive" | "territorial" | "curious" | "timid" | "docile" | "apex";
  habitat: string;
  maxHp: number;
  speed: number;
  preferredWeather: WeatherPhenomenon;
  dropItemId?: string;
}

export interface MajorBossDef {
  id: string;
  number: number;
  name: string;
  regionId: string;
  sectorId: string;
  maxHp: number;
  phases: number;
  weakPoint: string;
  rewardCoins: number;
  rewardXp: number;
}

export interface GrandStoryChapterDef {
  chapter: number;
  id: string;
  title: string;
  regionId: string;
  summary: string;
  rewardCoins: number;
  rewardXp: number;
}

export interface Challenge40Def {
  id: string;
  number: number;
  title: string;
  category: "combat" | "stealth" | "harvest" | "mine" | "rescue" | "race" | "puzzle" | "research" | "social";
  regionId: string;
  rewardCoins: number;
}

/**
 * Exact lunar horizon curvature drop in meters for a given surface distance.
 * Prevents flat-plane artifacts at 10-100 km scales.
 */
export function lunarCurvatureDropMeters(distMeters: number): number {
  const d = Math.max(0, distMeters);
  return Math.sqrt(MOON_RADIUS_METERS * MOON_RADIUS_METERS + d * d) - MOON_RADIUS_METERS;
}

/**
 * Converts absolute 100 km world coordinates into a camera-safe local float32 origin.
 */
export function worldToLocal(
  worldX: number,
  worldZ: number,
  originX: number,
  originZ: number
): { x: number; y: number; z: number } {
  const lx = worldX - originX;
  const lz = worldZ - originZ;
  const dist = Math.hypot(lx, lz);
  return {
    x: lx,
    y: -lunarCurvatureDropMeters(dist),
    z: lz,
  };
}

export function getSectorId(row: number, col: number): string {
  const r = Math.max(0, Math.min(SECTOR_GRID_COUNT - 1, Math.floor(row)));
  const c = Math.max(0, Math.min(SECTOR_GRID_COUNT - 1, Math.floor(col)));
  return `S${r}${c}`;
}

export function getSectorAtWorldPos(worldX: number, worldZ: number): SectorInfo {
  const col = Math.max(
    0,
    Math.min(SECTOR_GRID_COUNT - 1, Math.floor((worldX + WORLD_100K_HALF_METERS) / SECTOR_SIZE_METERS))
  );
  const row = Math.max(
    0,
    Math.min(SECTOR_GRID_COUNT - 1, Math.floor((worldZ + WORLD_100K_HALF_METERS) / SECTOR_SIZE_METERS))
  );
  return WORLD_100K_SECTORS[row * SECTOR_GRID_COUNT + col];
}

export function getStreamedSectors(
  worldX: number,
  worldZ: number,
  highDetailRadius = 1,
  midLodRadius = 2
): {
  current: SectorInfo;
  highDetail: SectorInfo[];
  midLod: SectorInfo[];
  unloadedCount: number;
} {
  const current = getSectorAtWorldPos(worldX, worldZ);
  const highDetail: SectorInfo[] = [];
  const midLod: SectorInfo[] = [];

  for (const s of WORLD_100K_SECTORS) {
    const cheb = Math.max(Math.abs(s.row - current.row), Math.abs(s.col - current.col));
    if (cheb <= highDetailRadius) {
      highDetail.push(s);
    } else if (cheb <= midLodRadius) {
      midLod.push(s);
    }
  }

  return {
    current,
    highDetail,
    midLod,
    unloadedCount: WORLD_100K_SECTORS.length - highDetail.length - midLod.length,
  };
}

export const MAJOR_REGIONS_20: MajorRegionDef[] = [
  { id: "paati_village", number: 1, name: "Paati's Grand Lunar Village", sectorId: "S44", biome: "Central Cooking Hub", accent: "#facc15", danger: "Safe", summary: "Warm golden dome village, spice markets, and mission command.", activities: ["Cooking", "Quests", "Social Hub"], weather: "clear_vacuum" },
  { id: "o2_mega_city", number: 2, name: "O2 Mega City", sectorId: "S34", biome: "Domed Metropolis", accent: "#38bdf8", danger: "Safe", summary: "Futuristic skyscrapers, elevated metro loop, and autonomous taxis.", activities: ["Delivery", "Shops", "Homes"], weather: "clear_vacuum" },
  { id: "crystal_caverns", number: 3, name: "Crystal Caverns", sectorId: "S22", biome: "Glowing Mineral Caves", accent: "#22d3ee", danger: "Expert", summary: "Giant cyan & magenta mineral caves guarded by the Crystal Guardian.", activities: ["Mining", "Boss Fight"], weather: "crystal_fog" },
  { id: "alien_hive", number: 4, name: "Alien Hive Territory", sectorId: "S67", biome: "Bioluminescent Hive", accent: "#d946ef", danger: "Legendary", summary: "Chitin tunnels ruled by the Alien Queen Worm.", activities: ["Combat", "Stealth Eggs"], weather: "alien_electrical_storm" },
  { id: "mega_greenhouse", number: 5, name: "Mega Greenhouse Colony", sectorId: "S46", biome: "Geodesic Agriculture", accent: "#4ade80", danger: "Easy", summary: "Multi-dome lunar farms tended by scientists and agri-bots.", activities: ["Farming", "Crop Defense"], weather: "clear_vacuum" },
  { id: "ancient_temple", number: 6, name: "Ancient Moon Temple", sectorId: "S72", biome: "Stealth Vault Ruins", accent: "#eab308", danger: "Hard", summary: "Subterranean vaults guarding Ancient Spice and royal gold relics.", activities: ["Stealth", "Hacking"], weather: "lunar_dust_storm" },
  { id: "meteor_valley", number: 7, name: "Meteor Valley", sectorId: "S17", biome: "Impact Crater Field", accent: "#fb923c", danger: "Medium", summary: "Rich meteorite seams scarred by active showers.", activities: ["Mining", "Survival"], weather: "meteor_shower" },
  { id: "lost_research", number: 8, name: "Lost Research Base", sectorId: "S51", biome: "Abandoned Lab Outpost", accent: "#818cf8", danger: "Medium", summary: "Derelict labs holding rare seeds, logs, and oxygen relays.", activities: ["Repair", "Puzzles"], weather: "lunar_dust_storm" },
  { id: "bio_forest", number: 9, name: "Bioluminescent Forest", sectorId: "S38", biome: "Glowing Alien Flora", accent: "#10b981", danger: "Medium", summary: "Radiant night flora home to truffles and emerald minerals.", activities: ["Foraging", "Research"], weather: "crystal_fog" },
  { id: "gold_mine", number: 10, name: "Underground Gold Mine", sectorId: "S50", biome: "Deep Extraction Shafts", accent: "#f59e0b", danger: "Hard", summary: "Layered shafts packed with copper, gold ore, and refined bullion.", activities: ["Drilling", "Heist"], weather: "geothermal_vent" },
  { id: "frozen_crater", number: 11, name: "Frozen Ice Crater", sectorId: "S94", biome: "South Pole Ice Cavern", accent: "#67e8f9", danger: "Expert", summary: "Sub-zero ice caves hiding thermal red crystals and mushrooms.", activities: ["Ice Mining", "Boss Fight"], weather: "ice_storm" },
  { id: "ship_wreck", number: 12, name: "Ancient Spaceship Wreckage", sectorId: "S04", biome: "Salvage Hull Field", accent: "#f43f5e", danger: "Hard", summary: "Colossal crashed freighter containing Golden Moonbeans & logs.", activities: ["Salvage", "Exploration"], weather: "solar_flare" },
  { id: "ocean_facility", number: 13, name: "Lunar Ocean Research Facility", sectorId: "S86", biome: "Submerged Dome Station", accent: "#0ea5e9", danger: "Hard", summary: "Pressurized subsurface water dome researching alien aquatic flora.", activities: ["Diving", "Research"], weather: "crystal_fog" },
  { id: "solar_desert", number: 14, name: "Solar Energy Desert", sectorId: "S29", biome: "Solar Array Plains", accent: "#fde047", danger: "Medium", summary: "Vast horizon of rotating mirror farms powering the Moon.", activities: ["Racing", "Repairs"], weather: "solar_flare" },
  { id: "cyber_district", number: 15, name: "Cyberpunk Moon District", sectorId: "S42", biome: "Neon Cityscape", accent: "#ec4899", danger: "Easy", summary: "Neon arcades, hoverboard tracks, and night food stalls.", activities: ["Trading", "Racing"], weather: "clear_vacuum" },
  { id: "alien_jungle", number: 16, name: "Alien Jungle", sectorId: "S78", biome: "Dense Exotic Flora", accent: "#22c55e", danger: "Hard", summary: "Tall alien canopies teeming with exotic ingredients and hunters.", activities: ["Hunting", "Photography"], weather: "alien_electrical_storm" },
  { id: "deep_rift", number: 17, name: "Deep Rift Canyon", sectorId: "S61", biome: "Suspended Cliff Bridges", accent: "#a855f7", danger: "Expert", summary: "Sheer lunar chasms spanned by glowing suspension bridges.", activities: ["Boss Fight", "Grappling"], weather: "lunar_dust_storm" },
  { id: "quantum_highlands", number: 18, name: "Quantum Crystal Highlands", sectorId: "S11", biome: "High-Altitude Shards", accent: "#c084fc", danger: "Legendary", summary: "Floating crystalline ridges pulsing with quantum energy cores.", activities: ["Mining", "Boss Fight"], weather: "solar_flare" },
  { id: "wildlife_sanctuary", number: 19, name: "Lunar Wildlife Sanctuary", sectorId: "S35", biome: "Peaceful Reserve", accent: "#34d399", danger: "Safe", summary: "Protected crater valley for gentle alien creatures and photography.", activities: ["Photography", "Pets"], weather: "clear_vacuum" },
  { id: "underground_city", number: 20, name: "Abandoned Underground City", sectorId: "S83", biome: "Lost Civilization", accent: "#fb7185", danger: "Legendary", summary: "Ancient buried metropolis hiding the ultimate galactic feast secret.", activities: ["Lore", "Vaults"], weather: "geothermal_vent" },
];

const REGION_BY_SECTOR = new Map(MAJOR_REGIONS_20.map((r) => [r.sectorId, r.id]));

export const WORLD_100K_SECTORS: SectorInfo[] = Array.from({ length: SECTOR_GRID_COUNT * SECTOR_GRID_COUNT }, (_, idx) => {
  const row = Math.floor(idx / SECTOR_GRID_COUNT);
  const col = idx % SECTOR_GRID_COUNT;
  const minX = -WORLD_100K_HALF_METERS + col * SECTOR_SIZE_METERS;
  const minZ = -WORLD_100K_HALF_METERS + row * SECTOR_SIZE_METERS;
  const id = getSectorId(row, col);
  const regionId = REGION_BY_SECTOR.get(id);
  const biomes = ["Basalt Mare", "Highland Ridge", "Crater Basin", "Regolith Plains", "Crystal Shelf"];
  const biome = regionId
    ? MAJOR_REGIONS_20.find((r) => r.id === regionId)!.biome
    : biomes[(row * 7 + col * 3) % biomes.length];
  return {
    id,
    row,
    col,
    centerX: minX + SECTOR_SIZE_METERS / 2,
    centerZ: minZ + SECTOR_SIZE_METERS / 2,
    minX,
    maxX: minX + SECTOR_SIZE_METERS,
    minZ,
    maxZ: minZ + SECTOR_SIZE_METERS,
    elevationSeed: ((row * 31 + col * 17) % 100) / 100,
    biome,
    regionId,
  };
});

export const ALIEN_ECOSYSTEM_20: EcosystemSpeciesDef[] = [
  { id: "eco_01", name: "Shadow Crawler", hostile: true, personality: "aggressive", habitat: "Alien Hive", maxHp: 85, speed: 4.2, preferredWeather: "alien_electrical_storm", dropItemId: "alien_chitin" },
  { id: "eco_02", name: "Crystal Spider", hostile: true, personality: "territorial", habitat: "Crystal Caverns", maxHp: 95, speed: 3.9, preferredWeather: "crystal_fog", dropItemId: "blue_crystal" },
  { id: "eco_03", name: "Rock Titan", hostile: true, personality: "territorial", habitat: "Underground Gold Mine", maxHp: 210, speed: 2.0, preferredWeather: "geothermal_vent", dropItemId: "gold_ore" },
  { id: "eco_04", name: "Plasma Flyer", hostile: true, personality: "aggressive", habitat: "Meteor Valley", maxHp: 110, speed: 4.5, preferredWeather: "meteor_shower", dropItemId: "meteorite_fragment" },
  { id: "eco_05", name: "Thorn Beast", hostile: true, personality: "territorial", habitat: "Alien Jungle", maxHp: 145, speed: 2.6, preferredWeather: "alien_electrical_storm", dropItemId: "glow_flower" },
  { id: "eco_06", name: "Alien Queen Worm", hostile: true, personality: "apex", habitat: "Alien Hive", maxHp: 620, speed: 3.1, preferredWeather: "alien_electrical_storm", dropItemId: "queens_crystal" },
  { id: "eco_07", name: "Crystal Guardian", hostile: true, personality: "apex", habitat: "Crystal Caverns", maxHp: 420, speed: 2.5, preferredWeather: "crystal_fog", dropItemId: "celestial_gem" },
  { id: "eco_08", name: "Burrowing Stalker", hostile: true, personality: "aggressive", habitat: "Deep Rift Canyon", maxHp: 130, speed: 3.8, preferredWeather: "lunar_dust_storm", dropItemId: "iron_ore" },
  { id: "eco_09", name: "Lunar Scorpion", hostile: true, personality: "territorial", habitat: "Solar Energy Desert", maxHp: 115, speed: 3.5, preferredWeather: "solar_flare", dropItemId: "copper_ore" },
  { id: "eco_10", name: "Toxic Mushroom Creature", hostile: true, personality: "territorial", habitat: "Bioluminescent Forest", maxHp: 120, speed: 2.2, preferredWeather: "crystal_fog", dropItemId: "blue_mushroom" },
  { id: "eco_11", name: "Floating Jelly Alien", hostile: false, personality: "curious", habitat: "Lunar Wildlife Sanctuary", maxHp: 70, speed: 1.8, preferredWeather: "clear_vacuum" },
  { id: "eco_12", name: "Armoured Hive Defender", hostile: true, personality: "territorial", habitat: "Alien Hive", maxHp: 185, speed: 2.4, preferredWeather: "alien_electrical_storm", dropItemId: "purple_crystal" },
  { id: "eco_13", name: "Quantum Phantom", hostile: true, personality: "curious", habitat: "Quantum Crystal Highlands", maxHp: 160, speed: 4.8, preferredWeather: "solar_flare", dropItemId: "quantum_pepper" },
  { id: "eco_14", name: "Lava Core Beast", hostile: true, personality: "aggressive", habitat: "Underground Gold Mine", maxHp: 230, speed: 2.3, preferredWeather: "geothermal_vent", dropItemId: "red_crystal" },
  { id: "eco_15", name: "Ancient Temple Sentinel", hostile: true, personality: "territorial", habitat: "Ancient Moon Temple", maxHp: 240, speed: 2.1, preferredWeather: "lunar_dust_storm", dropItemId: "ancient_gold_relic" },
  { id: "eco_16", name: "Ice Cave Predator", hostile: true, personality: "aggressive", habitat: "Frozen Ice Crater", maxHp: 175, speed: 3.7, preferredWeather: "ice_storm", dropItemId: "celestial_mushroom" },
  { id: "eco_17", name: "Sky Hunter", hostile: true, personality: "aggressive", habitat: "Deep Rift Canyon", maxHp: 150, speed: 4.9, preferredWeather: "lunar_dust_storm", dropItemId: "meteorite_fragment" },
  { id: "eco_18", name: "Alien Nest Builder", hostile: false, personality: "docile", habitat: "Bioluminescent Forest", maxHp: 90, speed: 1.6, preferredWeather: "crystal_fog" },
  { id: "eco_19", name: "Giant Crystal Turtle", hostile: false, personality: "docile", habitat: "Lunar Wildlife Sanctuary", maxHp: 300, speed: 1.1, preferredWeather: "clear_vacuum" },
  { id: "eco_20", name: "Legendary Lunar Leviathan", hostile: true, personality: "apex", habitat: "Lunar Ocean Research Facility", maxHp: 950, speed: 3.4, preferredWeather: "crystal_fog", dropItemId: "lunar_crown" },
];

export const MAJOR_BOSSES_10: MajorBossDef[] = [
  { id: "boss_01", number: 1, name: "Ancient Crystal Guardian", regionId: "crystal_caverns", sectorId: "S22", maxHp: 420, phases: 3, weakPoint: "Orange chest core", rewardCoins: 260, rewardXp: 480 },
  { id: "boss_02", number: 2, name: "Alien Queen Worm", regionId: "alien_hive", sectorId: "S67", maxHp: 620, phases: 3, weakPoint: "Violet inner maw", rewardCoins: 420, rewardXp: 650 },
  { id: "boss_03", number: 3, name: "The Deep Rift Titan", regionId: "deep_rift", sectorId: "S61", maxHp: 560, phases: 3, weakPoint: "Shoulder vents", rewardCoins: 380, rewardXp: 600 },
  { id: "boss_04", number: 4, name: "Quantum Hive Mother", regionId: "quantum_highlands", sectorId: "S11", maxHp: 680, phases: 3, weakPoint: "Prism halo", rewardCoins: 460, rewardXp: 720 },
  { id: "boss_05", number: 5, name: "The Frozen Moon Beast", regionId: "frozen_crater", sectorId: "S94", maxHp: 540, phases: 3, weakPoint: "Thermal belly crack", rewardCoins: 360, rewardXp: 580 },
  { id: "boss_06", number: 6, name: "The Lost Machine", regionId: "ship_wreck", sectorId: "S04", maxHp: 600, phases: 3, weakPoint: "Reactor eye", rewardCoins: 410, rewardXp: 640 },
  { id: "boss_07", number: 7, name: "Solar Core Colossus", regionId: "solar_desert", sectorId: "S29", maxHp: 640, phases: 3, weakPoint: "Mirror crown", rewardCoins: 440, rewardXp: 680 },
  { id: "boss_08", number: 8, name: "The Ancient Temple King", regionId: "ancient_temple", sectorId: "S72", maxHp: 700, phases: 3, weakPoint: "Gold amulet seal", rewardCoins: 500, rewardXp: 780 },
  { id: "boss_09", number: 9, name: "Sky Devourer", regionId: "alien_jungle", sectorId: "S78", maxHp: 740, phases: 3, weakPoint: "Wing turbine rings", rewardCoins: 540, rewardXp: 820 },
  { id: "boss_10", number: 10, name: "Legendary Lunar Leviathan", regionId: "ocean_facility", sectorId: "S86", maxHp: 950, phases: 4, weakPoint: "Bioluminescent crest", rewardCoins: 800, rewardXp: 1200 },
];

export const GRAND_STORY_15: GrandStoryChapterDef[] = [
  { chapter: 1, id: "gs_01", title: "The Missing Ingredients", regionId: "mega_greenhouse", summary: "Gather fresh harvest produce for Paati's first lunar soup.", rewardCoins: 120, rewardXp: 240 },
  { chapter: 2, id: "gs_02", title: "The Greenhouse Mystery", regionId: "lost_research", summary: "Recover lost rare seeds and repair the hydroponic relay.", rewardCoins: 180, rewardXp: 360 },
  { chapter: 3, id: "gs_03", title: "The Crystal Cave", regionId: "crystal_caverns", summary: "Topple the Ancient Crystal Guardian and claim blue shards.", rewardCoins: 280, rewardXp: 520 },
  { chapter: 4, id: "gs_04", title: "The Ancient Vault", regionId: "ancient_temple", summary: "Hack the temple security grid and steal the Ancient Spice Jar.", rewardCoins: 340, rewardXp: 640 },
  { chapter: 5, id: "gs_05", title: "The Alien Invasion", regionId: "alien_hive", summary: "Defend the lunar farms against crawling hive waves.", rewardCoins: 420, rewardXp: 780 },
  { chapter: 6, id: "gs_06", title: "The Legendary Moon Feast", regionId: "paati_village", summary: "Cook Paati's Grand Celestial Moon Feast.", rewardCoins: 600, rewardXp: 1000 },
  { chapter: 7, id: "gs_07", title: "The Lost Lunar City", regionId: "underground_city", summary: "Discover the buried metropolis beneath Sector S83.", rewardCoins: 520, rewardXp: 900 },
  { chapter: 8, id: "gs_08", title: "The Frozen Crater", regionId: "frozen_crater", summary: "Brave the ice storm for thermal crystals and mushrooms.", rewardCoins: 560, rewardXp: 950 },
  { chapter: 9, id: "gs_09", title: "The Ancient Machine", regionId: "ship_wreck", summary: "Power down the Lost Machine guarding Golden Moonbeans.", rewardCoins: 600, rewardXp: 1050 },
  { chapter: 10, id: "gs_10", title: "The Secret of the Alien Queen", regionId: "alien_hive", summary: "Uncover why the hive seeks Paati's royal spice recipe.", rewardCoins: 650, rewardXp: 1120 },
  { chapter: 11, id: "gs_11", title: "The Quantum Forest", regionId: "quantum_highlands", summary: "Traverse floating crystal ridges under solar flares.", rewardCoins: 700, rewardXp: 1200 },
  { chapter: 12, id: "gs_12", title: "The Lost Astronaut Expedition", regionId: "deep_rift", summary: "Rescue the missing science crew across Deep Rift bridges.", rewardCoins: 720, rewardXp: 1250 },
  { chapter: 13, id: "gs_13", title: "The Great Lunar Treasure", regionId: "ancient_temple", summary: "Face the Ancient Temple King for the Lunar Crown.", rewardCoins: 850, rewardXp: 1400 },
  { chapter: 14, id: "gs_14", title: "The Final Cosmic Harvest", regionId: "alien_jungle", summary: "Gather rare legendary ingredients before the eclipse.", rewardCoins: 950, rewardXp: 1600 },
  { chapter: 15, id: "gs_15", title: "Paati's Grand Galactic Feast", regionId: "paati_village", summary: "Unite all 20 lunar regions in the ultimate celebration feast!", rewardCoins: 2000, rewardXp: 3500 },
];

export const CHALLENGES_40: Challenge40Def[] = [
  "Alien nest rescue", "Crystal guardian hunt", "Rare fruit expedition", "Legendary vegetable harvest",
  "Underground mining", "Ancient treasure heist", "Security drone escape", "Lost astronaut rescue",
  "Oxygen emergency", "Meteor shower survival", "Lunar rover race", "Fragile cargo delivery",
  "Alien egg protection", "Research station repair", "Underground tunnel escape", "Ancient symbol puzzle",
  "Greenhouse defence", "Crystal extraction", "Abandoned spaceship exploration", "Lunar wildlife photography",
  "Alien creature research", "Hidden waterfall discovery", "Secret recipe hunt", "Solar generator restoration",
  "Spacecraft repair", "Cave exploration", "Rare mushroom search", "Boss arena challenge",
  "Treasure extraction", "Legendary ingredient expedition", "Rescue a lost Bot Vipe drone", "Repair a damaged bridge",
  "Power an abandoned city", "Explore an ancient underwater station", "Protect a peaceful alien village", "Deliver ingredients during a dust storm",
  "Find a hidden alien library", "Recover lost expedition equipment", "Complete a zero-gravity obstacle course", "Discover a secret moon civilisation",
].map((title, idx) => {
  const categories: Challenge40Def["category"][] = ["combat", "stealth", "harvest", "mine", "rescue", "race", "puzzle", "research", "social"];
  const region = MAJOR_REGIONS_20[idx % MAJOR_REGIONS_20.length];
  return {
    id: `c40_${String(idx + 1).padStart(2, "0")}`,
    number: idx + 1,
    title,
    category: categories[idx % categories.length],
    regionId: region.id,
    rewardCoins: 85 + (idx % 6) * 45,
  };
});

export function stepEcosystemFsm(input: {
  hostile: boolean;
  hpPct: number;
  distToPlayer: number;
  detectRange: number;
  attackRange: number;
  isStunned: boolean;
  isNight: boolean;
}): EcosystemFsmState {
  if (input.hpPct <= 0) return "DEFEATED";
  if (input.isStunned) return "STUNNED";
  if (!input.hostile) {
    if (input.distToPlayer < input.detectRange * 0.5) return "FLEE";
    return input.isNight ? "SLEEP" : "PATROL";
  }
  if (input.hpPct <= 20 && input.distToPlayer < input.detectRange) return "RETREAT";
  if (input.distToPlayer <= input.attackRange) return "ATTACK";
  if (input.distToPlayer <= input.detectRange) return "CHASE";
  if (input.distToPlayer <= input.detectRange * 1.4) return "INVESTIGATE";
  return input.isNight ? "GUARD" : "PATROL";
}

export function computeExplorationStats(discoveredSectorIds: string[]): {
  discoveredCount: number;
  totalSectors: number;
  percentage: number;
} {
  const valid = new Set(WORLD_100K_SECTORS.map((s) => s.id));
  const unique = new Set(discoveredSectorIds.filter((id) => valid.has(id)));
  return {
    discoveredCount: unique.size,
    totalSectors: WORLD_100K_SECTORS.length,
    percentage: Number(((unique.size / WORLD_100K_SECTORS.length) * 100).toFixed(1)),
  };
}

export interface SequentialChallengeDef {
  id: string;
  number: number; // 1..100
  title: string;
  goal: string;
  type: "visit" | "combat" | "collect" | "explore";
  pos: [number, number, number];
  sectorId: string;
  rewardCoins: number;
  rewardXp: number;
}

const C100_ANCHORS: Array<[string, number, number, string]> = [
  ["Crater Rim", -18, 22, "S55"],
  ["Greenhouse Gate", 18, -4, "S55"],
  ["Sci-Fi Lab Plaza", -18, -4, "S55"],
  ["Alien Outpost", 18, 18, "S55"],
  ["Night Food Stall", 62, -50, "S55"],
  ["MoonBrew Corner", -130, -125, "S55"],
  ["OrbitTech Hub", 130, -125, "S55"],
  ["LunarPharma Deck", -130, 125, "S55"],
  ["LunarMart Gate", 130, 125, "S55"],
  ["Golf Club Fairway", 205, -85, "S55"],
  ["Hover Race Arena", -215, 75, "S55"],
  ["Moon Forest Clearing", 0, -295, "S55"],
  ["O2 Mega City Plaza", -290, -280, "S55"],
  ["VIP Moon City", 240, -320, "S55"],
  ["Mars Diorama Pad", 295, 285, "S55"],
  ["Persian Oasis Gate", 420, 185, "S55"],
  ["Dockside Harbor", -420, -200, "S55"],
  ["Cyber City 2099", -400, 390, "S55"],
  ["Japanese Temple", 415, -395, "S55"],
  ["Crystal Observatory", 0, 415, "S55"],
];

const C100_TITLES = [
  "Scout Beacon",
  "Alien Patrol Clear",
  "Lunar Harvest Sweep",
  "Deep Crater Recon",
  "Supply Relay Check",
  "Ambush Defense",
  "Rare Crystal Scan",
  "Outpost Link-Up",
  "Raider Skirmish",
  "Frontier Telemetry",
];

/**
 * 365 Sequential Lunar Map Challenges (#1..#365 — a full year-long progression arc!)
 * unlocked one-by-one. Every challenge has an exact coordinate rendered directly
 * on the Satellite Atlas, Minimap, and live 3D Moon surface beacon.
 */
export const LUNAR_100_CHALLENGES: SequentialChallengeDef[] = Array.from({ length: 365 }, (_, i) => {
  const num = i + 1;
  const anchor = C100_ANCHORS[i % C100_ANCHORS.length];
  const ring = Math.floor(i / C100_ANCHORS.length);
  const angle = (i * 1.17) % (Math.PI * 2);
  const offsetR = ring === 0 ? 0 : 12 + (ring % 10) * 18;
  const x = Math.round(anchor[1] + Math.cos(angle) * offsetR);
  const z = Math.round(anchor[2] + Math.sin(angle) * offsetR);
  const types: SequentialChallengeDef["type"][] = ["visit", "combat", "collect", "explore"];
  const type = types[i % types.length];
  const tier = i < 60 ? "Rookie" : i < 150 ? "Veteran" : i < 260 ? "Elite" : "Legend";
  const label = `${tier}: ${C100_TITLES[i % C100_TITLES.length]} — ${anchor[0]}`;
  const goal =
    type === "combat"
      ? `Defeat alien forces near ${anchor[0]} & reach the golden beacon`
      : type === "collect"
        ? `Harvest fresh vegetables & rare ingredients at ${anchor[0]}`
        : `Travel manually to the golden beacon at ${anchor[0]}`;

  return {
    id: `mc365_${String(num).padStart(3, "0")}`,
    number: num,
    title: label,
    goal,
    type,
    pos: [x, 0, z],
    sectorId: anchor[3],
    rewardCoins: 45 + Math.floor(i / 5) * 15,
    rewardXp: 70 + Math.floor(i / 4) * 20,
  };
});
