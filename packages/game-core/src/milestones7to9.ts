export interface CraftRecipeDef {
  id: string;
  name: string;
  emoji: string;
  category: "refining" | "gear" | "culinary" | "relic";
  inputs: Record<string, number>;
  outputItemId: string;
  outputQty: number;
  rewardXp: number;
  description: string;
}

export interface RaceCheckpointDef {
  index: number;
  id: string;
  label: string;
  pos: [number, number, number];
  color: string;
}

export interface ExpansionAchievementDef {
  id: string;
  title: string;
  badge: string;
  emoji: string;
  requirement: string;
  rewardCoins: number;
  rewardXp: number;
}

export const CRAFTING_RECIPES: CraftRecipeDef[] = [
  {
    id: "craft_gold_bar",
    name: "Refine Gold Bar",
    emoji: "🟨",
    category: "refining",
    inputs: { gold_ore: 2 },
    outputItemId: "gold_bar",
    outputQty: 1,
    rewardXp: 65,
    description: "Smelt raw Temple Gold Ore into a high-value refined bullion bar.",
  },
  {
    id: "craft_energy_shield_plate",
    name: "Chitin Shield Plate",
    emoji: "🛡️",
    category: "gear",
    inputs: { alien_chitin: 2, iron_ore: 1 },
    outputItemId: "blue_crystal",
    outputQty: 1,
    rewardXp: 80,
    description: "Fuse Alien Chitin with Iron Ore into conductive barrier plating.",
  },
  {
    id: "craft_crystal_spice",
    name: "Quantum Spice Blend",
    emoji: "✨",
    category: "culinary",
    inputs: { crystal_pepper: 1, glow_flower: 1 },
    outputItemId: "quantum_pepper",
    outputQty: 1,
    rewardXp: 120,
    description: "Infuse spicy cave peppers with neon petals for Paati's elite recipes.",
  },
  {
    id: "craft_celestial_tonic",
    name: "Celestial Harvest Brew",
    emoji: "🧪",
    category: "culinary",
    inputs: { moon_tomato: 2, star_berry: 1 },
    outputItemId: "crystal_apple",
    outputQty: 1,
    rewardXp: 70,
    description: "Concentrate fresh lunar crops into a crisp crystalline delicacy.",
  },
  {
    id: "craft_relic_core",
    name: "Ancient Relic Core",
    emoji: "💎",
    category: "relic",
    inputs: { blue_crystal: 1, purple_crystal: 1, meteorite_fragment: 1 },
    outputItemId: "celestial_gem",
    outputQty: 1,
    rewardXp: 200,
    description: "Synthesize three rare minerals into a radiant Celestial Gemstone.",
  },
];

export const LUNAR_RACE_TRACK: RaceCheckpointDef[] = [
  { index: 1, id: "rc_1", label: "Gate 1 • Launch Straight", pos: [28, 0, -18], color: "#38bdf8" },
  { index: 2, id: "rc_2", label: "Gate 2 • Greenhouse Chicane", pos: [54, 0, -34], color: "#4ade80" },
  { index: 3, id: "rc_3", label: "Gate 3 • Meteor Bend", pos: [62, 0, 14], color: "#fb923c" },
  { index: 4, id: "rc_4", label: "Gate 4 • Hive Rim Drift", pos: [24, 0, 52], color: "#d946ef" },
  { index: 5, id: "rc_5", label: "Gate 5 • Temple Return", pos: [-38, 0, 38], color: "#facc15" },
  { index: 6, id: "rc_6", label: "Gate 6 • Finish Arch", pos: [-26, 0, -24], color: "#22d3ee" },
];

export const EXPANSION_ACHIEVEMENTS: ExpansionAchievementDef[] = [
  { id: "ea_first_exp", title: "First Expedition", badge: "Lunar Scout", emoji: "🚀", requirement: "Complete any Hunt challenge or sector scan", rewardCoins: 50, rewardXp: 80 },
  { id: "ea_first_boss", title: "Titan Toppler", badge: "Boss Hunter", emoji: "⚔️", requirement: "Defeat any multi-phase boss", rewardCoins: 150, rewardXp: 240 },
  { id: "ea_legend_ing", title: "Cosmic Pantry", badge: "Master Forager", emoji: "✨", requirement: "Collect any legendary ingredient", rewardCoins: 120, rewardXp: 190 },
  { id: "ea_first_vault", title: "Ghost Infiltrator", badge: "Vault Breaker", emoji: "🔐", requirement: "Crack the Ancient Temple stealth vault", rewardCoins: 160, rewardXp: 260 },
  { id: "ea_world_disc", title: "100km Cartographer", badge: "Star Mapper", emoji: "🌌", requirement: "Discover 10 sectors on the 100km Atlas", rewardCoins: 180, rewardXp: 280 },
  { id: "ea_master_miner", title: "Master Miner", badge: "Core Driller", emoji: "⛏️", requirement: "Refine or craft 1 item at the Forge", rewardCoins: 90, rewardXp: 140 },
  { id: "ea_race_champ", title: "Crater Racer", badge: "Velocity Ace", emoji: "🏁", requirement: "Complete a lap on the Lunar Race Track", rewardCoins: 140, rewardXp: 210 },
  { id: "ea_galactic_chef", title: "Galactic Chef", badge: "Paati's Pride", emoji: "🍲", requirement: "Deliver a story chapter feast to Paati", rewardCoins: 200, rewardXp: 350 },
];

/**
 * Validates whether a crafting/refining recipe can be executed from current inventory.
 */
export function canCraftRecipe(
  recipe: CraftRecipeDef,
  inventory: Record<string, number>
): { ok: boolean; missing: { itemId: string; need: number; have: number }[] } {
  const missing: { itemId: string; need: number; have: number }[] = [];
  for (const [itemId, need] of Object.entries(recipe.inputs)) {
    const have = Math.max(0, inventory[itemId] ?? 0);
    if (have < need) missing.push({ itemId, need, have });
  }
  return { ok: missing.length === 0, missing };
}
