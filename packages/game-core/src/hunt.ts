export type HuntMissionStatus =
  | "AVAILABLE"
  | "ACCEPTED"
  | "IN_PROGRESS"
  | "OBJECTIVES_COMPLETED"
  | "RETURN_REQUIRED"
  | "DELIVERING"
  | "COMPLETED"
  | "FAILED";

export type HuntDifficulty = "Easy" | "Medium" | "Hard" | "Expert" | "Legendary";

export type HuntRarity = "common" | "rare" | "legendary";

export type HuntItemCategory =
  | "fruits"
  | "vegetables"
  | "minerals"
  | "treasures"
  | "alien_drops"
  | "tools"
  | "equipment"
  | "mission_items";

export type EnemyFsmState =
  | "IDLE"
  | "PATROL"
  | "INVESTIGATE"
  | "CHASE"
  | "ATTACK"
  | "DODGE"
  | "STUNNED"
  | "RETREAT"
  | "DEFEATED";

export interface HuntItemDef {
  id: string;
  name: string;
  category: HuntItemCategory;
  rarity: HuntRarity;
  icon: string;
  color: string;
  sourceZone: string;
  description: string;
  harvestMethod: "normal" | "tool" | "timed" | "puzzle" | "combat" | "crop";
  respawnSec: number;
  qualityBase: number;
  valueCoins: number;
  growSec?: number;
  waterNeed?: number;
  recipeTag?: string;
}

export interface HuntEnemyFamily {
  id: string;
  name: string;
  archetype: string;
  role: string;
  difficulty: HuntDifficulty;
  maxHp: number;
  speed: number;
  damage: number;
  detectRange: number;
  attackRange: number;
  cooldownSec: number;
  weakPoint: string;
  conceptImage?: string;
  color: string;
  accentColor: string;
  drops: string[];
  homePos: [number, number, number];
  isBoss?: boolean;
  phases?: {
    phase: 1 | 2 | 3;
    title: string;
    hpThresholdPct: number;
    pattern: string;
    vulnerableWindow: string;
  }[];
}

export interface HuntEquipmentDef {
  id: string;
  name: string;
  role: string;
  emoji: string;
  rarity: HuntRarity;
  baseCost: number;
  maxLevel: number;
  energyCost: number;
  benefitPerLevel: string;
  damageBonus: number;
  shieldBonus: number;
  mineSpeedBonus: number;
  scanRangeBonus: number;
}

export interface HuntZoneDef {
  id: string;
  code: string;
  name: string;
  pos: [number, number, number];
  radius: number;
  biome: string;
  danger: HuntDifficulty;
  accent: string;
  description: string;
  resources: string[];
  enemies: string[];
}

export interface HuntMiningNodeDef {
  id: string;
  itemId: string;
  label: string;
  pos: [number, number, number];
  hardness: number;
  yieldQty: number;
  rarity: HuntRarity;
  zoneId: string;
}

export interface HuntStoryChapterDef {
  chapter: number;
  id: string;
  title: string;
  subtitle: string;
  recipeName: string;
  recipeTier: "Beginner" | "Explorer" | "Advanced" | "Rare" | "Legendary" | "Ancient";
  destinationZoneId: string;
  thunglishBrief: string;
  englishBrief: string;
  thunglishComplete: string;
  requiredItems: Record<string, number>;
  requiredObjectives: { id: string; label: string; kind: "boss" | "vault" | "mine" | "crop" | "event" }[];
  bonusObjectives: string[];
  rewardXp: number;
  rewardCoins: number;
  unlocksRecipe: string;
  prerequisiteChapter: number | null;
}

export interface ChallengeTemplateDef {
  id: string;
  code: string;
  title: string;
  difficulty: HuntDifficulty;
  zoneId: string;
  objectiveType: "combat" | "stealth" | "mine" | "harvest" | "puzzle" | "rescue" | "race" | "delivery" | "boss";
  targetCount: number;
  timeLimitSec: number;
  description: string;
  rewardXp: number;
  rewardCoins: number;
  rewardItemId?: string;
}

export interface HuntWorldEventDef {
  id: string;
  title: string;
  emoji: string;
  zoneId: string;
  durationSec: number;
  cooldownSec: number;
  description: string;
  rewardCoins: number;
  rewardXp: number;
  rewardItemId: string;
}

export interface BotVipeModuleDef {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  benefit: string;
  statKey: "scanner" | "storage" | "shield" | "nav" | "mining";
}

export interface HuntProgressState {
  activeChapterId: string | null;
  chapterStatus: Record<string, HuntMissionStatus>;
  completedChapterIds: string[];
  completedObjectives: Record<string, boolean>;
  defeatedBossIds: string[];
  equipmentLevels: Record<string, number>;
  unlockedBotModules: string[];
  vaultsCleared: string[];
  completedChallengeIds: string[];
  minedNodeIds: string[];
  unlockedRecipes: string[];
}

export const INITIAL_HUNT_PROGRESS: HuntProgressState = {
  activeChapterId: "ch1_missing_ingredients",
  chapterStatus: { ch1_missing_ingredients: "ACCEPTED" },
  completedChapterIds: [],
  completedObjectives: {},
  defeatedBossIds: [],
  equipmentLevels: {
    eq_blaster: 1,
    eq_stun: 1,
    eq_scanner: 1,
  },
  unlockedBotModules: [],
  vaultsCleared: [],
  completedChallengeIds: [],
  minedNodeIds: [],
  unlockedRecipes: ["Lunar Masala Dosa"],
};

export const HUNT_ITEMS: HuntItemDef[] = [
  // Vegetables & Common Crops
  { id: "moon_tomato", name: "Moon Tomato", category: "vegetables", rarity: "common", icon: "🍅", color: "#ef4444", sourceZone: "Mega Greenhouse", description: "Juicy crimson tomato grown under curved lunar glass.", harvestMethod: "crop", respawnSec: 45, qualityBase: 80, valueCoins: 18, growSec: 25, waterNeed: 1, recipeTag: "Cosmic Vegetable Feast" },
  { id: "golden_carrot", name: "Golden Carrot", category: "vegetables", rarity: "common", icon: "🥕", color: "#f59e0b", sourceZone: "Mega Greenhouse", description: "Crisp sunlit root rich in lunar beta-carotene.", harvestMethod: "crop", respawnSec: 50, qualityBase: 82, valueCoins: 20, growSec: 30, waterNeed: 1, recipeTag: "Cosmic Vegetable Feast" },
  { id: "lunar_potato", name: "Lunar Potato", category: "vegetables", rarity: "common", icon: "🥔", color: "#b45309", sourceZone: "Mega Greenhouse", description: "Starchy crater-soil potato perfect for masala filling.", harvestMethod: "crop", respawnSec: 40, qualityBase: 78, valueCoins: 15, growSec: 24, waterNeed: 1 },
  { id: "cosmic_pumpkin", name: "Cosmic Pumpkin", category: "vegetables", rarity: "rare", icon: "🎃", color: "#ea580c", sourceZone: "Mega Greenhouse", description: "Glowing orange pumpkin swollen by low lunar gravity.", harvestMethod: "crop", respawnSec: 90, qualityBase: 88, valueCoins: 42, growSec: 50, waterNeed: 2 },
  { id: "alien_corn", name: "Alien Corn", category: "vegetables", rarity: "rare", icon: "🌽", color: "#facc15", sourceZone: "Alien Hive", description: "Electric-gold kernels humming softly in the dark.", harvestMethod: "combat", respawnSec: 80, qualityBase: 85, valueCoins: 38 },
  { id: "solar_lettuce", name: "Solar Lettuce", category: "vegetables", rarity: "common", icon: "🥬", color: "#4ade80", sourceZone: "Mega Greenhouse", description: "Ultra-crisp leafy greens grown under mirror reflectors.", harvestMethod: "crop", respawnSec: 35, qualityBase: 75, valueCoins: 14, growSec: 20, waterNeed: 1 },
  { id: "lunar_cucumber", name: "Lunar Cucumber", category: "vegetables", rarity: "common", icon: "🥒", color: "#22c55e", sourceZone: "Mega Greenhouse", description: "Hydrating cool cucumber treasured by spacewalkers.", harvestMethod: "crop", respawnSec: 35, qualityBase: 76, valueCoins: 16, growSec: 22, waterNeed: 1 },
  { id: "crystal_pepper", name: "Crystal Pepper", category: "vegetables", rarity: "rare", icon: "🌶️", color: "#f43f5e", sourceZone: "Crystal Cave", description: "Translucent spicy chili that warms astronauts instantly.", harvestMethod: "combat", respawnSec: 75, qualityBase: 90, valueCoins: 48, recipeTag: "Cosmic Vegetable Feast" },
  { id: "blue_mushroom", name: "Blue Crystal Mushroom", category: "vegetables", rarity: "rare", icon: "🍄", color: "#38bdf8", sourceZone: "Crystal Cave", description: "Bioluminescent cap mushroom pulsing beside crystal veins.", harvestMethod: "tool", respawnSec: 70, qualityBase: 91, valueCoins: 55, recipeTag: "Legendary Moon Feast" },
  { id: "glow_flower", name: "Glow Flower", category: "vegetables", rarity: "rare", icon: "🌸", color: "#e879f9", sourceZone: "Mega Greenhouse", description: "Edible neon petal bloom harvested by gentle timing.", harvestMethod: "timed", respawnSec: 85, qualityBase: 89, valueCoins: 46 },

  // Fruits
  { id: "star_berry", name: "Star Berry", category: "fruits", rarity: "common", icon: "🫐", color: "#818cf8", sourceZone: "Mega Greenhouse", description: "Sweet indigo berries speckled like distant stars.", harvestMethod: "normal", respawnSec: 45, qualityBase: 82, valueCoins: 22, growSec: 28, waterNeed: 1 },
  { id: "moon_melon", name: "Moon Melon", category: "fruits", rarity: "rare", icon: "🍈", color: "#34d399", sourceZone: "Lost Research Base", description: "Giant hydrating melon with silver rind stripes.", harvestMethod: "crop", respawnSec: 90, qualityBase: 87, valueCoins: 44, growSec: 45, waterNeed: 2 },
  { id: "crystal_apple", name: "Crystal Apple", category: "fruits", rarity: "rare", icon: "🍎", color: "#fb7185", sourceZone: "Crystal Cave", description: "Faceted ruby-like apple ringing softly when bitten.", harvestMethod: "puzzle", respawnSec: 95, qualityBase: 92, valueCoins: 60, recipeTag: "Cosmic Vegetable Feast" },
  { id: "ancient_starfruit", name: "Ancient Starfruit", category: "fruits", rarity: "legendary", icon: "⭐", color: "#fde047", sourceZone: "Ancient Moon Temple", description: "Five-pointed golden fruit preserved inside temple vaults.", harvestMethod: "puzzle", respawnSec: 180, qualityBase: 98, valueCoins: 140 },

  // Minerals
  { id: "iron_ore", name: "Lunar Iron Ore", category: "minerals", rarity: "common", icon: "🪨", color: "#94a3b8", sourceZone: "Meteor Valley", description: "Dense metallic rock used for tools and shields.", harvestMethod: "tool", respawnSec: 60, qualityBase: 75, valueCoins: 20 },
  { id: "gold_ore", name: "Gold Ore", category: "minerals", rarity: "rare", icon: "🪙", color: "#facc15", sourceZone: "Ancient Moon Temple", description: "Heavy gleaming gold ore veined with moon quartz.", harvestMethod: "tool", respawnSec: 90, qualityBase: 88, valueCoins: 65 },
  { id: "blue_crystal", name: "Blue Lunar Crystal", category: "minerals", rarity: "rare", icon: "🔷", color: "#38bdf8", sourceZone: "Crystal Cave", description: "High-energy shard harvested near the Crystal Guardian.", harvestMethod: "tool", respawnSec: 85, qualityBase: 90, valueCoins: 72 },
  { id: "purple_crystal", name: "Purple Alien Crystal", category: "minerals", rarity: "rare", icon: "🔮", color: "#a855f7", sourceZone: "Alien Hive", description: "Resonant violet mineral pulsing with hive energy.", harvestMethod: "combat", respawnSec: 95, qualityBase: 93, valueCoins: 85 },
  { id: "meteorite_fragment", name: "Meteorite Fragment", category: "minerals", rarity: "rare", icon: "☄️", color: "#fb923c", sourceZone: "Meteor Valley", description: "Scorched deep-space alloy forged in crater impacts.", harvestMethod: "timed", respawnSec: 90, qualityBase: 89, valueCoins: 68 },

  // Treasures & Mission Items
  { id: "ancient_spice", name: "Ancient Spice Jar", category: "mission_items", rarity: "legendary", icon: "🏺", color: "#f59e0b", sourceZone: "Ancient Moon Temple", description: "Sealed royal masala canister sought by Paati for decades.", harvestMethod: "puzzle", respawnSec: 0, qualityBase: 100, valueCoins: 220, recipeTag: "Legendary Moon Feast" },
  { id: "ancient_gold_relic", name: "Ancient Gold Relic", category: "treasures", rarity: "rare", icon: "🥇", color: "#eab308", sourceZone: "Ancient Moon Temple", description: "Ornate lunar civilization medallion locked in vaults.", harvestMethod: "puzzle", respawnSec: 180, qualityBase: 94, valueCoins: 120 },
  { id: "celestial_gem", name: "Celestial Gemstone", category: "treasures", rarity: "legendary", icon: "💎", color: "#67e8f9", sourceZone: "Crystal Cave", description: "Prismatic jewel glowing like trapped starlight.", harvestMethod: "combat", respawnSec: 240, qualityBase: 99, valueCoins: 280, recipeTag: "Legendary Moon Feast" },
  { id: "queens_crystal", name: "Queen's Crystal", category: "alien_drops", rarity: "legendary", icon: "👑", color: "#d946ef", sourceZone: "Alien Hive", description: "Heart-shard dropped when the Alien Queen retreats.", harvestMethod: "combat", respawnSec: 240, qualityBase: 100, valueCoins: 320 },
  { id: "lunar_crown", name: "Ancient Lunar Crown", category: "treasures", rarity: "legendary", icon: "🏅", color: "#fde047", sourceZone: "Ancient Moon Temple", description: "Lost monarch's circlet discovered inside the secret vault.", harvestMethod: "puzzle", respawnSec: 0, qualityBase: 100, valueCoins: 380 },
  { id: "alien_chitin", name: "Alien Chitin Shard", category: "alien_drops", rarity: "common", icon: "🟣", color: "#a855f7", sourceZone: "Alien Hive", description: "Lightweight violet carapace useful for shield plating.", harvestMethod: "combat", respawnSec: 40, qualityBase: 80, valueCoins: 28 },
  { id: "quantum_pepper", name: "Quantum Pepper", category: "mission_items", rarity: "legendary", icon: "✨", color: "#f472b6", sourceZone: "Alien Hive", description: "Fictional legendary spice that shimmers between flavors.", harvestMethod: "combat", respawnSec: 240, qualityBase: 99, valueCoins: 260 },
  { id: "copper_ore", name: "Lunar Copper Ore", category: "minerals", rarity: "common", icon: "🟫", color: "#c2410c", sourceZone: "Underground Gold Mine", description: "Conductive ore used for oxygen relays and tool wiring.", harvestMethod: "tool", respawnSec: 55, qualityBase: 76, valueCoins: 24 },
  { id: "red_crystal", name: "Red Thermal Crystal", category: "minerals", rarity: "rare", icon: "🔻", color: "#ef4444", sourceZone: "Frozen Crater", description: "Warm glowing shard discovered beneath south-pole ice.", harvestMethod: "tool", respawnSec: 85, qualityBase: 90, valueCoins: 76 },
  { id: "emerald_mineral", name: "Emerald Lunar Mineral", category: "minerals", rarity: "rare", icon: "💚", color: "#10b981", sourceZone: "Bioluminescent Forest", description: "Deep green translucent gem growing beside glowing roots.", harvestMethod: "tool", respawnSec: 90, qualityBase: 92, valueCoins: 88 },
  { id: "gold_bar", name: "Refined Gold Bar", category: "treasures", rarity: "rare", icon: "🟨", color: "#fbbf24", sourceZone: "Underground Gold Mine", description: "Smelted expedition bar recovered from the old mining vault.", harvestMethod: "puzzle", respawnSec: 180, qualityBase: 95, valueCoins: 150 },
  { id: "solar_pepper", name: "Solar Pepper", category: "vegetables", rarity: "rare", icon: "🌶️", color: "#f97316", sourceZone: "Frozen Crater", description: "Radiant chili that stays warm in -130°C lunar shade.", harvestMethod: "timed", respawnSec: 70, qualityBase: 88, valueCoins: 46 },
  { id: "alien_truffle", name: "Alien Truffle", category: "vegetables", rarity: "rare", icon: "🟫", color: "#a855f7", sourceZone: "Bioluminescent Forest", description: "Aromatic subterranean delicacy detected by Bot Vipe.", harvestMethod: "puzzle", respawnSec: 95, qualityBase: 93, valueCoins: 78 },
  { id: "golden_moonbean", name: "Golden Moonbean", category: "fruits", rarity: "legendary", icon: "🫘", color: "#fde047", sourceZone: "Ancient Spaceship Wreckage", description: "Preserved seed pod from an ancient deep-space freighter.", harvestMethod: "puzzle", respawnSec: 210, qualityBase: 98, valueCoins: 210 },
  { id: "celestial_mushroom", name: "Celestial Mushroom", category: "vegetables", rarity: "legendary", icon: "🍄", color: "#67e8f9", sourceZone: "Frozen Crater", description: "Starlight-speckled cap pulsing softly inside ice caverns.", harvestMethod: "combat", respawnSec: 220, qualityBase: 99, valueCoins: 245 },
];

export const HUNT_ENEMY_FAMILIES: HuntEnemyFamily[] = [
  {
    id: "crystal_crawler",
    name: "Crystal Spider",
    archetype: "Shadow Crawler",
    role: "Fast pack hunter • Web traps",
    difficulty: "Medium",
    maxHp: 90,
    speed: 4.1,
    damage: 12,
    detectRange: 14,
    attackRange: 2.4,
    cooldownSec: 1.5,
    weakPoint: "Purple abdomen sac",
    conceptImage: "/images/hunt/crystal-spider.jpg",
    color: "#7e22ce",
    accentColor: "#d946ef",
    drops: ["alien_chitin", "purple_crystal"],
    homePos: [-42, 0, -28],
  },
  {
    id: "lunar_brute",
    name: "Rock Titan",
    archetype: "Lunar Brute",
    role: "Heavy armored guard • Ground slam",
    difficulty: "Hard",
    maxHp: 190,
    speed: 2.1,
    damage: 22,
    detectRange: 12,
    attackRange: 3.1,
    cooldownSec: 2.8,
    weakPoint: "Glowing orange chest core",
    conceptImage: "/images/hunt/crystal-guardian.jpg",
    color: "#0f766e",
    accentColor: "#22d3ee",
    drops: ["iron_ore", "blue_crystal"],
    homePos: [-68, 0, 22],
  },
  {
    id: "sky_stalker",
    name: "Plasma Flyer",
    archetype: "Sky Stalker",
    role: "Aerial patrol • Dive pulse",
    difficulty: "Medium",
    maxHp: 105,
    speed: 3.6,
    damage: 14,
    detectRange: 18,
    attackRange: 7.5,
    cooldownSec: 2.2,
    weakPoint: "Wing thruster ring",
    color: "#0284c7",
    accentColor: "#38bdf8",
    drops: ["meteorite_fragment", "blue_crystal"],
    homePos: [58, 4, -36],
  },
  {
    id: "toxic_root_beast",
    name: "Thorn Beast",
    archetype: "Toxic Root Beast",
    role: "Flora guardian • Spore burst",
    difficulty: "Hard",
    maxHp: 145,
    speed: 2.6,
    damage: 16,
    detectRange: 13,
    attackRange: 3.6,
    cooldownSec: 2.4,
    weakPoint: "Open petal crown",
    conceptImage: "/images/hunt/thorn-beast.jpg",
    color: "#be185d",
    accentColor: "#f472b6",
    drops: ["glow_flower", "crystal_apple"],
    homePos: [36, 0, -44],
  },
  {
    id: "crystal_guardian",
    name: "Ancient Crystal Guardian",
    archetype: "Regional Boss",
    role: "3-phase mineral sentinel",
    difficulty: "Expert",
    maxHp: 420,
    speed: 2.5,
    damage: 24,
    detectRange: 20,
    attackRange: 4.5,
    cooldownSec: 2.0,
    weakPoint: "Tri-gem orange chest core",
    conceptImage: "/images/hunt/crystal-guardian.jpg",
    color: "#0891b2",
    accentColor: "#f97316",
    drops: ["blue_crystal", "celestial_gem"],
    homePos: [-92, 0, -56],
    isBoss: true,
    phases: [
      { phase: 1, title: "Awakening Tremor", hpThresholdPct: 100, pattern: "Slow rock sweep + cyan shard ring", vulnerableWindow: "2.5s after heavy slam" },
      { phase: 2, title: "Crystal Barrier", hpThresholdPct: 66, pattern: "Summons 2 rotating shard shields & arena spikes", vulnerableWindow: "Hit chest core with EMP or Blaster" },
      { phase: 3, title: "Supernova Core", hpThresholdPct: 33, pattern: "Fast dash charge + pulsing radial shockwave", vulnerableWindow: "Evade slam → orange core opens 3s" },
    ],
  },
  {
    id: "alien_queen",
    name: "Alien Queen Worm",
    archetype: "Apex Hive Boss",
    role: "3-phase colossal cave sovereign",
    difficulty: "Legendary",
    maxHp: 620,
    speed: 3.1,
    damage: 30,
    detectRange: 24,
    attackRange: 5.2,
    cooldownSec: 1.8,
    weakPoint: "Violet inner maw during roar",
    conceptImage: "/images/hunt/alien-queen-worm.jpg",
    color: "#581c87",
    accentColor: "#e879f9",
    drops: ["queens_crystal", "quantum_pepper", "ancient_spice"],
    homePos: [92, 0, 58],
    isBoss: true,
    phases: [
      { phase: 1, title: "Subterranean Lunge", hpThresholdPct: 100, pattern: "Burrows & erupts with violet crystal spray", vulnerableWindow: "Stun during post-lunge recovery" },
      { phase: 2, title: "Hive Call", hpThresholdPct: 65, pattern: "Spawns Shadow Crawler wave + sweeping bite", vulnerableWindow: "EMP interrupts Hive Call" },
      { phase: 3, title: "Sovereign Frenzy", hpThresholdPct: 30, pattern: "Triple burrow slam + radiant maw beam", vulnerableWindow: "Shield deflects beam → expose maw 3.5s" },
    ],
  },
];

export const HUNT_EQUIPMENT: HuntEquipmentDef[] = [
  { id: "eq_blaster", name: "Energy Blaster", role: "Ranged non-graphic pulse bolt", emoji: "🔫", rarity: "common", baseCost: 60, maxLevel: 5, energyCost: 8, benefitPerLevel: "+14 Pulse Damage", damageBonus: 14, shieldBonus: 0, mineSpeedBonus: 0, scanRangeBonus: 0 },
  { id: "eq_plasma", name: "Plasma Launcher", role: "Heavy arc burst for armored Titans", emoji: "💥", rarity: "rare", baseCost: 140, maxLevel: 5, energyCost: 18, benefitPerLevel: "+26 Armor Damage", damageBonus: 26, shieldBonus: 0, mineSpeedBonus: 0, scanRangeBonus: 0 },
  { id: "eq_stun", name: "Stun Device", role: "High-voltage freeze pulse", emoji: "⚡", rarity: "common", baseCost: 50, maxLevel: 5, energyCost: 12, benefitPerLevel: "+0.8s Stun Window", damageBonus: 8, shieldBonus: 0, mineSpeedBonus: 0, scanRangeBonus: 0 },
  { id: "eq_shield", name: "Energy Shield", role: "Absorbs boss shockwaves & beam hits", emoji: "🛡️", rarity: "rare", baseCost: 110, maxLevel: 5, energyCost: 15, benefitPerLevel: "+18% Damage Block", damageBonus: 0, shieldBonus: 18, mineSpeedBonus: 0, scanRangeBonus: 0 },
  { id: "eq_emp", name: "EMP Pulse", role: "Drops crystal barriers & stuns drones", emoji: "🌐", rarity: "rare", baseCost: 130, maxLevel: 5, energyCost: 22, benefitPerLevel: "+20% Barrier Break", damageBonus: 18, shieldBonus: 10, mineSpeedBonus: 0, scanRangeBonus: 0 },
  { id: "eq_laser", name: "Mining Laser", role: "Extracts rare ore & crystal veins fast", emoji: "🔦", rarity: "common", baseCost: 75, maxLevel: 5, energyCost: 6, benefitPerLevel: "+30% Mine Speed", damageBonus: 4, shieldBonus: 0, mineSpeedBonus: 30, scanRangeBonus: 0 },
  { id: "eq_scanner", name: "Treasure Scanner", role: "Pings relics, caves & rare crops", emoji: "📡", rarity: "common", baseCost: 65, maxLevel: 5, energyCost: 5, benefitPerLevel: "+60m Scan Radius", damageBonus: 0, shieldBonus: 0, mineSpeedBonus: 0, scanRangeBonus: 60 },
  { id: "eq_grapple", name: "Grappling Tool", role: "Quickly evade slams & cross craters", emoji: "🪝", rarity: "rare", baseCost: 95, maxLevel: 5, energyCost: 10, benefitPerLevel: "+12% Evade Speed", damageBonus: 0, shieldBonus: 8, mineSpeedBonus: 0, scanRangeBonus: 15 },
  { id: "eq_flashlight", name: "UV Cave Flashlight", role: "Reveals weak points & stealth lasers", emoji: "💡", rarity: "common", baseCost: 45, maxLevel: 5, energyCost: 3, benefitPerLevel: "+15% Weak-Point Hit", damageBonus: 6, shieldBonus: 0, mineSpeedBonus: 10, scanRangeBonus: 25 },
];

export const HUNT_ZONES: HuntZoneDef[] = [
  { id: "mega_greenhouse", code: "HZ-01", name: "Mega Greenhouse Colony", pos: [34, 0, -28], radius: 28, biome: "Geodesic Farming Domes", danger: "Easy", accent: "#4ade80", description: "Multi-dome lunar colony tended by agri-bots and scientists.", resources: ["moon_tomato", "golden_carrot", "lunar_potato", "glow_flower", "star_berry"], enemies: ["toxic_root_beast"] },
  { id: "crystal_cave", code: "HZ-02", name: "Crystal Caverns", pos: [-92, 0, -56], radius: 34, biome: "Glowing Mineral Cavern", danger: "Expert", accent: "#38bdf8", description: "Deep cyan-and-magenta crystal cavern guarded by the Ancient Crystal Guardian.", resources: ["blue_crystal", "blue_mushroom", "crystal_pepper", "crystal_apple", "celestial_gem"], enemies: ["crystal_crawler", "crystal_guardian"] },
  { id: "alien_hive", code: "HZ-03", name: "Alien Hive Territory", pos: [92, 0, 58], radius: 36, biome: "Bioluminescent Hive Basin", danger: "Legendary", accent: "#d946ef", description: "Violet chitin tunnels ruled by the colossal Alien Queen Worm.", resources: ["purple_crystal", "alien_corn", "alien_chitin", "queens_crystal", "quantum_pepper"], enemies: ["crystal_crawler", "sky_stalker", "alien_queen"] },
  { id: "ancient_temple", code: "HZ-04", name: "Ancient Moon Temple & Vault", pos: [-84, 0, 72], radius: 32, biome: "Stealth Vault Ruins", danger: "Hard", accent: "#facc15", description: "Secured subterranean vault housing Ancient Spice and royal gold relics.", resources: ["ancient_spice", "gold_ore", "ancient_gold_relic", "ancient_starfruit", "lunar_crown"], enemies: ["lunar_brute"] },
  { id: "meteor_valley", code: "HZ-05", name: "Meteor Valley Mine", pos: [76, 0, -78], radius: 30, biome: "Impact Crater Field", danger: "Medium", accent: "#fb923c", description: "Scarred basin rich in meteorite alloy and iron ore deposits.", resources: ["iron_ore", "gold_ore", "meteorite_fragment"], enemies: ["sky_stalker", "lunar_brute"] },
  { id: "lost_research", code: "HZ-06", name: "Lost Research Base", pos: [-46, 0, 48], radius: 28, biome: "Abandoned Lab Outpost", danger: "Medium", accent: "#818cf8", description: "Frozen agricultural outpost hiding rare melons and lost seed cores.", resources: ["moon_melon", "cosmic_pumpkin", "lunar_cucumber"], enemies: ["crystal_crawler"] },
  { id: "bio_forest", code: "HZ-07", name: "Bioluminescent Forest", pos: [118, 0, -28], radius: 34, biome: "Glowing Alien Jungle", danger: "Medium", accent: "#10b981", description: "Neon-lit flora valley rich in alien truffles and emerald minerals.", resources: ["emerald_mineral", "alien_truffle", "glow_flower"], enemies: ["toxic_root_beast"] },
  { id: "gold_mine", code: "HZ-08", name: "Underground Gold Mine", pos: [-126, 0, 12], radius: 32, biome: "Deep Extraction Shafts", danger: "Hard", accent: "#eab308", description: "Old robotic mine loaded with copper seams, gold ore, and bullion.", resources: ["copper_ore", "gold_ore", "gold_bar"], enemies: ["lunar_brute"] },
  { id: "frozen_crater", code: "HZ-09", name: "Frozen Ice Crater", pos: [14, 0, 124], radius: 36, biome: "South Pole Ice Cavern", danger: "Expert", accent: "#67e8f9", description: "Sub-zero cavern hiding thermal red crystals and celestial mushrooms.", resources: ["red_crystal", "solar_pepper", "celestial_mushroom"], enemies: ["sky_stalker", "crystal_crawler"] },
  { id: "ship_wreck", code: "HZ-10", name: "Ancient Spaceship Wreckage", pos: [-26, 0, -126], radius: 34, biome: "Salvage Hull Field", danger: "Hard", accent: "#f43f5e", description: "Crashed star-freighter holding preserved Golden Moonbeans and relics.", resources: ["golden_moonbean", "meteorite_fragment", "ancient_gold_relic"], enemies: ["sky_stalker", "lunar_brute"] },
];

export const HUNT_MINING_NODES: HuntMiningNodeDef[] = [
  { id: "node_iron_1", itemId: "iron_ore", label: "Iron Crater Vein", pos: [66, 0, -68], hardness: 2, yieldQty: 2, rarity: "common", zoneId: "meteor_valley" },
  { id: "node_meteor_1", itemId: "meteorite_fragment", label: "Meteorite Core", pos: [82, 0, -82], hardness: 3, yieldQty: 1, rarity: "rare", zoneId: "meteor_valley" },
  { id: "node_blue_1", itemId: "blue_crystal", label: "Blue Crystal Cluster", pos: [-82, 0, -48], hardness: 3, yieldQty: 2, rarity: "rare", zoneId: "crystal_cave" },
  { id: "node_gold_1", itemId: "gold_ore", label: "Temple Gold Seam", pos: [-78, 0, 62], hardness: 4, yieldQty: 1, rarity: "rare", zoneId: "ancient_temple" },
  { id: "node_purple_1", itemId: "purple_crystal", label: "Hive Crystal Spire", pos: [84, 0, 50], hardness: 4, yieldQty: 1, rarity: "rare", zoneId: "alien_hive" },
  { id: "node_celestial_1", itemId: "celestial_gem", label: "Celestial Gem Geode", pos: [-96, 0, -60], hardness: 5, yieldQty: 1, rarity: "legendary", zoneId: "crystal_cave" },
  { id: "node_copper_1", itemId: "copper_ore", label: "Copper Shaft Vein", pos: [-118, 0, 8], hardness: 2, yieldQty: 2, rarity: "common", zoneId: "gold_mine" },
  { id: "node_gold_bar_1", itemId: "gold_bar", label: "Mine Vault Bullion", pos: [-132, 0, 18], hardness: 4, yieldQty: 1, rarity: "rare", zoneId: "gold_mine" },
  { id: "node_emerald_1", itemId: "emerald_mineral", label: "Emerald Root Cluster", pos: [114, 0, -24], hardness: 3, yieldQty: 1, rarity: "rare", zoneId: "bio_forest" },
  { id: "node_red_1", itemId: "red_crystal", label: "Red Thermal Spire", pos: [18, 0, 118], hardness: 4, yieldQty: 1, rarity: "rare", zoneId: "frozen_crater" },
  { id: "node_moonbean_1", itemId: "golden_moonbean", label: "Freighter Seed Vault", pos: [-22, 0, -120], hardness: 4, yieldQty: 1, rarity: "legendary", zoneId: "ship_wreck" },
  { id: "node_cel_mush_1", itemId: "celestial_mushroom", label: "Starlight Ice Cap", pos: [8, 0, 128], hardness: 4, yieldQty: 1, rarity: "legendary", zoneId: "frozen_crater" },
];

export const HUNT_STORY_CHAPTERS: HuntStoryChapterDef[] = [
  {
    chapter: 1,
    id: "ch1_missing_ingredients",
    title: "The Missing Ingredients",
    subtitle: "Chapter 1 • Beginner Expedition",
    recipeName: "Lunar Harvest Soup",
    recipeTier: "Beginner",
    destinationZoneId: "mega_greenhouse",
    thunglishBrief: "Dei astronaut! First Mega Greenhouse-ku poi 2 Moon Tomato, 1 Golden Carrot, 1 Star Berry eduthuttu vaa!",
    englishBrief: "Head to the Mega Greenhouse Colony and bring back 2 Moon Tomatoes, 1 Golden Carrot, and 1 Star Berry.",
    thunglishComplete: "Ahaa! Fresh harvest vandhachu! Next chapter open aayiduchu da!",
    requiredItems: { moon_tomato: 2, golden_carrot: 1, star_berry: 1 },
    requiredObjectives: [{ id: "obj_ch1_crop", label: "Harvest greenhouse crops", kind: "crop" }],
    bonusObjectives: ["Harvest without taking alien damage", "Upgrade any scanner or blaster"],
    rewardXp: 240,
    rewardCoins: 120,
    unlocksRecipe: "Lunar Harvest Soup",
    prerequisiteChapter: null,
  },
  {
    chapter: 2,
    id: "ch2_greenhouse_mystery",
    title: "The Greenhouse Mystery",
    subtitle: "Chapter 2 • Explorer Expedition",
    recipeName: "Cosmic Vegetable Feast",
    recipeTier: "Explorer",
    destinationZoneId: "lost_research",
    thunglishBrief: "Lost Research Base-la rare seeds marandhupochu! 1 Lunar Potato, 1 Moon Melon, 1 Glow Flower recover pannitu vaa!",
    englishBrief: "Recover rare crops from the Lost Research Base and defend the Mega Greenhouse!",
    thunglishComplete: "Super da! Greenhouse ippo full power-la glow aagudhu!",
    requiredItems: { lunar_potato: 1, moon_melon: 1, glow_flower: 1 },
    requiredObjectives: [{ id: "obj_ch2_mine", label: "Mine 1 Iron Ore deposit", kind: "mine" }],
    bonusObjectives: ["Defeat a Thorn Beast guardian", "Water 2 rare crops"],
    rewardXp: 360,
    rewardCoins: 180,
    unlocksRecipe: "Cosmic Vegetable Feast",
    prerequisiteChapter: 1,
  },
  {
    chapter: 3,
    id: "ch3_crystal_cave",
    title: "The Crystal Cave",
    subtitle: "Chapter 3 • Advanced Boss Hunt",
    recipeName: "Crystal Pepper Rasam",
    recipeTier: "Advanced",
    destinationZoneId: "crystal_cave",
    thunglishBrief: "Crystal Cave-la Ancient Crystal Guardian thoongitu irukku! Adha stun pannitu Blue Crystal, Crystal Pepper, Blue Mushroom eduthuttu vaa!",
    englishBrief: "Enter Crystal Caverns, defeat the Ancient Crystal Guardian, and collect rare cave ingredients.",
    thunglishComplete: "Boss-aye kazhattitta da! Paati proud-a irukken!",
    requiredItems: { blue_crystal: 1, crystal_pepper: 1, blue_mushroom: 1 },
    requiredObjectives: [{ id: "obj_ch3_boss", label: "Defeat Ancient Crystal Guardian", kind: "boss" }],
    bonusObjectives: ["Use Energy Shield against barrier phase", "Mine a Blue Crystal Cluster"],
    rewardXp: 520,
    rewardCoins: 280,
    unlocksRecipe: "Crystal Pepper Rasam",
    prerequisiteChapter: 2,
  },
  {
    chapter: 4,
    id: "ch4_ancient_vault",
    title: "The Ancient Vault",
    subtitle: "Chapter 4 • Stealth Heist",
    recipeName: "Royal Temple Masala",
    recipeTier: "Rare",
    destinationZoneId: "ancient_temple",
    thunglishBrief: "Sound podama Ancient Moon Temple vault-a hack pannu! Ancient Spice Jar & Gold Ore kondu vaa!",
    englishBrief: "Infiltrate the Ancient Moon Temple vault via stealth hacking and recover the Ancient Spice Jar.",
    thunglishComplete: "Secret masala kidaichiruchu! Idhu 1000-year old recipe da!",
    requiredItems: { ancient_spice: 1, gold_ore: 1 },
    requiredObjectives: [{ id: "obj_ch4_vault", label: "Bypass & loot Ancient Vault", kind: "vault" }],
    bonusObjectives: ["Keep detection meter below 60%", "Recover the Ancient Gold Relic"],
    rewardXp: 640,
    rewardCoins: 340,
    unlocksRecipe: "Royal Temple Masala",
    prerequisiteChapter: 3,
  },
  {
    chapter: 5,
    id: "ch5_alien_invasion",
    title: "The Alien Invasion",
    subtitle: "Chapter 5 • Expert Defense",
    recipeName: "Hive Starfire Biryani",
    recipeTier: "Legendary",
    destinationZoneId: "alien_hive",
    thunglishBrief: "Aliens crop-a attack pannuraanga! Purple Alien Crystal, Alien Corn & Alien Chitin gather pannitu Alien Queen-a face pannu!",
    englishBrief: "Hold back the invasion and harvest rare hive ingredients before confronting the Alien Queen.",
    thunglishComplete: "Moon safe aayiduchu! Oru final feast mattum baaki!",
    requiredItems: { purple_crystal: 1, alien_corn: 1, alien_chitin: 2 },
    requiredObjectives: [{ id: "obj_ch5_event", label: "Trigger or clear a World Event", kind: "event" }],
    bonusObjectives: ["Use EMP Pulse during Hive Call", "Upgrade Energy Blaster to Lv.3"],
    rewardXp: 780,
    rewardCoins: 420,
    unlocksRecipe: "Hive Starfire Biryani",
    prerequisiteChapter: 4,
  },
  {
    chapter: 6,
    id: "ch6_legendary_feast",
    title: "The Legendary Moon Feast",
    subtitle: "Chapter 6 • Finale Boss & Feast",
    recipeName: "Grand Celestial Moon Feast",
    recipeTier: "Ancient",
    destinationZoneId: "alien_hive",
    thunglishBrief: "FINAL CHAPTER DA! Alien Queen Worm-a defeat pannitu, Celestial Gem, Queen's Crystal, Quantum Pepper ellam Paati-kitta kodu!",
    englishBrief: "Defeat the Alien Queen Worm and deliver all legendary ingredients to complete Paati's Grand Celestial Moon Feast.",
    thunglishComplete: "THALAIVA!! Universe-laye best chef & astronaut neeye da!! 🎉",
    requiredItems: { celestial_gem: 1, queens_crystal: 1, quantum_pepper: 1, ancient_spice: 1 },
    requiredObjectives: [{ id: "obj_ch6_boss", label: "Defeat Alien Queen Worm", kind: "boss" }],
    bonusObjectives: ["Collect Ancient Lunar Crown", "Finish all 6 story chapters"],
    rewardXp: 1500,
    rewardCoins: 900,
    unlocksRecipe: "Grand Celestial Moon Feast",
    prerequisiteChapter: 5,
  },
];

export const CHALLENGE_TEMPLATES: ChallengeTemplateDef[] = [
  { id: "chal_01", code: "C01", title: "Alien Hive Invasion", difficulty: "Hard", zoneId: "alien_hive", objectiveType: "combat", targetCount: 3, timeLimitSec: 180, description: "Stun alien crawlers and recover a rare Purple Alien Crystal.", rewardXp: 240, rewardCoins: 110, rewardItemId: "purple_crystal" },
  { id: "chal_02", code: "C02", title: "Hidden Vault Heist", difficulty: "Expert", zoneId: "ancient_temple", objectiveType: "stealth", targetCount: 1, timeLimitSec: 150, description: "Bypass security drones, hack the vault terminal, and extract Ancient Spice.", rewardXp: 320, rewardCoins: 180, rewardItemId: "ancient_spice" },
  { id: "chal_03", code: "C03", title: "Crystal Mining Rush", difficulty: "Medium", zoneId: "crystal_cave", objectiveType: "mine", targetCount: 2, timeLimitSec: 120, description: "Extract 2 Blue Crystal veins with your Mining Laser.", rewardXp: 180, rewardCoins: 95, rewardItemId: "blue_crystal" },
  { id: "chal_04", code: "C04", title: "Greenhouse Rescue", difficulty: "Easy", zoneId: "mega_greenhouse", objectiveType: "harvest", targetCount: 3, timeLimitSec: 120, description: "Restore irrigation and save 3 Moon Tomatoes.", rewardXp: 140, rewardCoins: 70, rewardItemId: "moon_tomato" },
  { id: "chal_05", code: "C05", title: "Zero-Gravity Fruit Chase", difficulty: "Medium", zoneId: "lost_research", objectiveType: "harvest", targetCount: 3, timeLimitSec: 90, description: "Snatch drifting Moon Melons before the timer expires.", rewardXp: 175, rewardCoins: 85, rewardItemId: "moon_melon" },
  { id: "chal_06", code: "C06", title: "Oxygen Emergency", difficulty: "Medium", zoneId: "lost_research", objectiveType: "puzzle", targetCount: 1, timeLimitSec: 110, description: "Stabilize the emergency oxygen relay grid.", rewardXp: 190, rewardCoins: 90, rewardItemId: "iron_ore" },
  { id: "chal_07", code: "C07", title: "Meteor Shower Escape", difficulty: "Hard", zoneId: "meteor_valley", objectiveType: "mine", targetCount: 2, timeLimitSec: 100, description: "Dodge falling fragments and grab Meteorite Alloy.", rewardXp: 230, rewardCoins: 120, rewardItemId: "meteorite_fragment" },
  { id: "chal_08", code: "C08", title: "Ancient Temple Puzzle", difficulty: "Hard", zoneId: "ancient_temple", objectiveType: "puzzle", targetCount: 1, timeLimitSec: 140, description: "Decode the lunar symbol grid to unseal the gold relic.", rewardXp: 260, rewardCoins: 140, rewardItemId: "ancient_gold_relic" },
  { id: "chal_09", code: "C09", title: "Alien Egg Recovery", difficulty: "Hard", zoneId: "alien_hive", objectiveType: "stealth", targetCount: 1, timeLimitSec: 130, description: "Recover glowing hive pods gently without waking the Queen.", rewardXp: 270, rewardCoins: 145, rewardItemId: "alien_corn" },
  { id: "chal_10", code: "C10", title: "Lost Astronaut Rescue", difficulty: "Medium", zoneId: "meteor_valley", objectiveType: "rescue", targetCount: 1, timeLimitSec: 150, description: "Locate the distress beacon and escort the stranded scout.", rewardXp: 200, rewardCoins: 110, rewardItemId: "golden_carrot" },
  { id: "chal_11", code: "C11", title: "Lunar Crater Racing", difficulty: "Easy", zoneId: "mega_greenhouse", objectiveType: "race", targetCount: 3, timeLimitSec: 75, description: "Boost through 3 crater checkpoints on your hover bike.", rewardXp: 150, rewardCoins: 80, rewardItemId: "star_berry" },
  { id: "chal_12", code: "C12", title: "Fragile Drone Delivery", difficulty: "Medium", zoneId: "mega_greenhouse", objectiveType: "delivery", targetCount: 1, timeLimitSec: 120, description: "Deliver delicate Glow Flowers straight to Paati intact.", rewardXp: 190, rewardCoins: 105, rewardItemId: "glow_flower" },
  { id: "chal_13", code: "C13", title: "Night Cave Expedition", difficulty: "Expert", zoneId: "crystal_cave", objectiveType: "mine", targetCount: 2, timeLimitSec: 150, description: "Explore deep shards with limited UV Flashlight energy.", rewardXp: 310, rewardCoins: 170, rewardItemId: "blue_mushroom" },
  { id: "chal_14", code: "C14", title: "Guardian Boss Hunt", difficulty: "Expert", zoneId: "crystal_cave", objectiveType: "boss", targetCount: 1, timeLimitSec: 240, description: "Topple the Ancient Crystal Guardian across 3 phases.", rewardXp: 480, rewardCoins: 260, rewardItemId: "celestial_gem" },
  { id: "chal_15", code: "C15", title: "Treasure Extraction", difficulty: "Legendary", zoneId: "ancient_temple", objectiveType: "stealth", targetCount: 1, timeLimitSec: 180, description: "Claim the Ancient Lunar Crown and escape before lockdown.", rewardXp: 560, rewardCoins: 340, rewardItemId: "lunar_crown" },
  { id: "chal_16", code: "C16", title: "Security Drone Avoidance", difficulty: "Hard", zoneId: "ancient_temple", objectiveType: "stealth", targetCount: 1, timeLimitSec: 110, description: "Slip past orbiting Sky Stalkers without raising alarms.", rewardXp: 240, rewardCoins: 130, rewardItemId: "gold_ore" },
  { id: "chal_17", code: "C17", title: "Mining Machine Repair", difficulty: "Medium", zoneId: "meteor_valley", objectiveType: "puzzle", targetCount: 1, timeLimitSec: 120, description: "Reconnect the valley extractor's power coils.", rewardXp: 195, rewardCoins: 100, rewardItemId: "iron_ore" },
  { id: "chal_18", code: "C18", title: "Underground Tunnel Escape", difficulty: "Hard", zoneId: "crystal_cave", objectiveType: "race", targetCount: 2, timeLimitSec: 95, description: "Sprint out before falling crystal stalactites block the exit.", rewardXp: 250, rewardCoins: 135, rewardItemId: "crystal_pepper" },
  { id: "chal_19", code: "C19", title: "Alien Computer Hacking", difficulty: "Expert", zoneId: "alien_hive", objectiveType: "puzzle", targetCount: 1, timeLimitSec: 120, description: "Crack the hive cipher to unlock Quantum Pepper coordinates.", rewardXp: 340, rewardCoins: 190, rewardItemId: "quantum_pepper" },
  { id: "chal_20", code: "C20", title: "Queen Sovereign Showdown", difficulty: "Legendary", zoneId: "alien_hive", objectiveType: "boss", targetCount: 1, timeLimitSec: 300, description: "Challenge the Alien Queen Worm for the Queen's Crystal.", rewardXp: 650, rewardCoins: 420, rewardItemId: "queens_crystal" },
];

export const HUNT_WORLD_EVENTS: HuntWorldEventDef[] = [
  { id: "ev_alien_inv", title: "Alien Invasion", emoji: "👾", zoneId: "mega_greenhouse", durationSec: 90, cooldownSec: 180, description: "Crystal Spiders rush the Mega Greenhouse perimeter!", rewardCoins: 110, rewardXp: 180, rewardItemId: "alien_chitin" },
  { id: "ev_meteor_sh", title: "Meteor Shower", emoji: "☄️", zoneId: "meteor_valley", durationSec: 80, cooldownSec: 150, description: "Fresh Meteorite Fragments scatter across Meteor Valley.", rewardCoins: 120, rewardXp: 190, rewardItemId: "meteorite_fragment" },
  { id: "ev_rare_crys", title: "Rare Crystal Bloom", emoji: "💎", zoneId: "crystal_cave", durationSec: 100, cooldownSec: 200, description: "Unstable energy uncovers a gleaming Blue Crystal seam.", rewardCoins: 130, rewardXp: 210, rewardItemId: "blue_crystal" },
  { id: "ev_ship_sig", title: "Abandoned Ship Signal", emoji: "🛸", zoneId: "lost_research", durationSec: 110, cooldownSec: 220, description: "A salvage beacon pulses near the Lost Research Base.", rewardCoins: 140, rewardXp: 220, rewardItemId: "gold_ore" },
  { id: "ev_distress", title: "Distress Beacon", emoji: "🆘", zoneId: "meteor_valley", durationSec: 90, cooldownSec: 180, description: "A fellow astronaut needs rescue supplies!", rewardCoins: 115, rewardXp: 185, rewardItemId: "golden_carrot" },
  { id: "ev_green_em", title: "Greenhouse Emergency", emoji: "🚨", zoneId: "mega_greenhouse", durationSec: 75, cooldownSec: 160, description: "Hydroponic dome pressure dropped — save the crops!", rewardCoins: 100, rewardXp: 165, rewardItemId: "moon_tomato" },
  { id: "ev_vault_act", title: "Vault Door Unsealed", emoji: "🔐", zoneId: "ancient_temple", durationSec: 120, cooldownSec: 240, description: "Security window opened briefly at the Ancient Temple.", rewardCoins: 180, rewardXp: 280, rewardItemId: "ancient_gold_relic" },
  { id: "ev_crop_bloom", title: "Rare Crop Bloom", emoji: "🌸", zoneId: "mega_greenhouse", durationSec: 95, cooldownSec: 180, description: "Starlight flares cause Glow Flowers to burst across bays.", rewardCoins: 115, rewardXp: 190, rewardItemId: "glow_flower" },
  { id: "ev_boss_wake", title: "Guardian Awakening", emoji: "🗿", zoneId: "crystal_cave", durationSec: 150, cooldownSec: 300, description: "The Crystal Guardian's orange core surges with power!", rewardCoins: 240, rewardXp: 380, rewardItemId: "celestial_gem" },
  { id: "ev_convoy", title: "Supply Convoy Alert", emoji: "🚚", zoneId: "alien_hive", durationSec: 100, cooldownSec: 200, description: "Protect the spice drone flying near the Alien Hive.", rewardCoins: 160, rewardXp: 260, rewardItemId: "purple_crystal" },
];

export const BOT_VIPE_MODULES: BotVipeModuleDef[] = [
  { id: "bv_scanner", name: "Rare Scanner Array", emoji: "📡", cost: 90, benefit: "Highlights hidden minerals & bosses +120m", statKey: "scanner" },
  { id: "bv_storage", name: "Cargo Pocket Pack", emoji: "🎒", cost: 110, benefit: "+25 inventory capacity & auto-pickup", statKey: "storage" },
  { id: "bv_shield", name: "Aegis Holo-Shield", emoji: "🛡️", cost: 140, benefit: "Blocks 15% damage near Bot Vipe", statKey: "shield" },
  { id: "bv_nav", name: "Quantum Waypoint AI", emoji: "🧭", cost: 100, benefit: "Direct bearing compass to quest items", statKey: "nav" },
  { id: "bv_mining", name: "Laser Assist Drone", emoji: "⚙️", cost: 130, benefit: "+25% mining yield on crystal nodes", statKey: "mining" },
];

export const SKETCHFAB_ASSET_AUDIT = [
  { category: "Aliens & Bosses (6 Poly.pizza GLBs)", asset: "pp_spider, pp_alien_worm, pp_rock_titan, pp_alien_scout, pp_thorn_beast, pp_sky_stalker", status: "Optimized & Live", license: "CC0 / CC BY 3.0", notes: "Quaternius (CC0), Poly by Google, Meli M, NateGazzard (CC BY 3.0)." },
  { category: "Kenney Space & Modular Kits (105 GLBs)", asset: "ks_* (65 space) + km_* (40 modular sci-fi corridors & gates)", status: "Verified Local GLB", license: "CC0 1.0 Public Domain", notes: "Official Kenney.nl packs (8.68 MB total) powering new ruins & shipwrecks." },
  { category: "Kenney Survival, Food & Nature (115 GLBs)", asset: "kv_* (45 survival) + kf_* (35 food) + kn_* (35 nature)", status: "Verified Local GLB", license: "CC0 1.0 Public Domain", notes: "Official Kenney.nl packs (1.73 MB total) — chests, barrels, bridges & crops." },
  { category: "Poly.pizza Hunt Props (23 GLBs)", asset: "Crystals, jewels, chest, crown, 9 crops, dome, greenhouse, temple & 4 tools", status: "Optimized & Live", license: "CC0 / CC BY 3.0", notes: "Normalized, bottom-aligned & 512px texture-capped in Blender 5.3." },
  { category: "Base Moon Universe (197 GLBs)", asset: "Cities, vehicles, pets, characters, landmarks & props", status: "Verified Local GLB", license: "CC BY 4.0 / Project", notes: "Two-tier DistanceCull across 2400m × 2400m Moon." },
  { category: "Total Active Library", asset: "666 SHA-256 unique local GLBs (197 base + 29 Poly.pizza + 440 Kenney CC0)", status: "Production Ready", license: "CC0 / CC BY", notes: "Zero duplicates, zero NC/paid assets. Manifests saved in public/assets/." },
];

/**
 * Strictly checks whether a player satisfies Paati's chapter delivery prerequisites.
 * Prevents submitting incomplete ingredient sets or claiming duplicate chapter rewards.
 */
export function evaluatePaatiDelivery(
  chapter: HuntStoryChapterDef,
  inventory: Record<string, number>,
  progress: HuntProgressState
): {
  canDeliver: boolean;
  alreadyCompleted: boolean;
  missingItems: { itemId: string; need: number; have: number }[];
  missingObjectives: { id: string; label: string }[];
  status: HuntMissionStatus;
} {
  const alreadyCompleted = progress.completedChapterIds.includes(chapter.id);
  const missingItems: { itemId: string; need: number; have: number }[] = [];

  for (const [itemId, need] of Object.entries(chapter.requiredItems)) {
    const have = Math.max(0, inventory[itemId] ?? 0);
    if (have < need) {
      missingItems.push({ itemId, need, have });
    }
  }

  const missingObjectives = chapter.requiredObjectives.filter(
    (obj) => !progress.completedObjectives[obj.id]
  );

  const canDeliver = !alreadyCompleted && missingItems.length === 0 && missingObjectives.length === 0;

  let status: HuntMissionStatus = progress.chapterStatus[chapter.id] ?? "AVAILABLE";
  if (alreadyCompleted) {
    status = "COMPLETED";
  } else if (canDeliver) {
    status = "RETURN_REQUIRED";
  } else if (
    status === "ACCEPTED" ||
    Object.values(chapter.requiredItems).some((_, idx) => {
      const k = Object.keys(chapter.requiredItems)[idx];
      return (inventory[k] ?? 0) > 0;
    })
  ) {
    status = "IN_PROGRESS";
  }

  return { canDeliver, alreadyCompleted, missingItems, missingObjectives, status };
}

/**
 * Finite-state machine step for enemy AI across all 6 families.
 */
export function stepEnemyFsm(input: {
  current: EnemyFsmState;
  hpPct: number;
  distToPlayer: number;
  detectRange: number;
  attackRange: number;
  isStunned: boolean;
  attackOnCooldown: boolean;
}): EnemyFsmState {
  if (input.hpPct <= 0) return "DEFEATED";
  if (input.isStunned) return "STUNNED";
  if (input.hpPct <= 18 && input.distToPlayer < input.detectRange * 0.9) return "RETREAT";
  if (input.distToPlayer <= input.attackRange) {
    return input.attackOnCooldown ? "DODGE" : "ATTACK";
  }
  if (input.distToPlayer <= input.detectRange) return "CHASE";
  if (input.distToPlayer <= input.detectRange * 1.35) return "INVESTIGATE";
  return input.current === "IDLE" ? "PATROL" : "PATROL";
}

/**
 * Generates a deterministic 4-digit bypass sequence for the Stealth Vault Hacking puzzle.
 */
export function generateSecurityPuzzle(seed: number): { code: number[]; hint: string } {
  const s = Math.abs(Math.floor(seed)) || 1;
  const code = [
    ((s * 3 + 1) % 9) + 1,
    ((s * 5 + 4) % 9) + 1,
    ((s * 7 + 2) % 9) + 1,
    ((s * 2 + 6) % 9) + 1,
  ];
  return {
    code,
    hint: `Vault Locksum = ${code.reduce((a, b) => a + b, 0)}`,
  };
}
