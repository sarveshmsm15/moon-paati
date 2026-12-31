import type {
  AlienEnemyState,
  DialogueLine,
  MissionDefinition,
  RecipeDefinition,
  AstronautCustomization,
  WorldZoneId,
} from "@moon-paati/shared-types";

export const DEFAULT_CUSTOMIZATION: AstronautCustomization = {
  suitColor: "#F4EFE6",
  visorTint: "#DE8435",
  accentColor: "#E40712",
  badge: "DOSA-1",
};

export const INGREDIENT_CATALOG: Record<string, { id: string; name: string; zone: string; color: string; icon: string }> = {
  starlight_rice: { id: "starlight_rice", name: "Starlight Rice", zone: "Greenhouse", color: "#F4EFE6", icon: "🌾" },
  moon_curry_leaves: { id: "moon_curry_leaves", name: "Moon Curry Leaves", zone: "Greenhouse", color: "#4ADE80", icon: "🌿" },
  crater_onion: { id: "crater_onion", name: "Crater Onion", zone: "Crater Zone", color: "#C084FC", icon: "🧅" },
  crater_tomato: { id: "crater_tomato", name: "Crater Tomato", zone: "Greenhouse", color: "#F87171", icon: "🍅" },
  green_chili: { id: "green_chili", name: "Green Chili", zone: "Greenhouse", color: "#22C55E", icon: "🌶️" },
  cooking_oil: { id: "cooking_oil", name: "Lunar Cooking Oil", zone: "Supply Station", color: "#FACC15", icon: "🫗" },
  cosmic_pepper: { id: "cosmic_pepper", name: "Cosmic Pepper", zone: "Alien Territory", color: "#FBBF24", icon: "✨" },
  roasted_moon_beans: { id: "roasted_moon_beans", name: "Roasted Moon Beans", zone: "Supply Station", color: "#A16207", icon: "🫘" },
  health_kit: { id: "health_kit", name: "Space Health Kit", zone: "Supply Station", color: "#EF4444", icon: "🩹" },
};

export const RECIPES: RecipeDefinition[] = [
  {
    id: "lunar_masala_dosa",
    name: "Lunar Masala Dosa",
    description: "Crispy golden crepe fermented under 1/6th Earth gravity with spiced crater-onion filling.",
    ingredients: {
      starlight_rice: 1,
      moon_curry_leaves: 1,
      crater_onion: 1,
    },
    rewardXp: 150,
    rewardCoins: 60,
    cookTimeSeconds: 4,
  },
  {
    id: "astronaut_rasam",
    name: "Astronaut Rasam",
    description: "Tangy, peppery lunar immunity broth that keeps spacewalkers warm in -130°C shade.",
    ingredients: {
      crater_tomato: 1,
      moon_curry_leaves: 1,
      cosmic_pepper: 1,
    },
    rewardXp: 180,
    rewardCoins: 75,
    cookTimeSeconds: 4,
  },
  {
    id: "zero_g_filter_coffee",
    name: "Zero-G Filter Coffee",
    description: "Frothy brass-davara decoction engineered not to float away during orbital briefings.",
    ingredients: {
      roasted_moon_beans: 2,
    },
    rewardXp: 120,
    rewardCoins: 45,
    cookTimeSeconds: 3,
  },
  {
    id: "lunar_masala_uttapam",
    name: "Lunar Masala Uttapam",
    description: "Fluffy crater-onion & tomato pancake seared crisp under golden solar reflectors.",
    ingredients: {
      starlight_rice: 1,
      crater_onion: 1,
      crater_tomato: 1,
    },
    rewardXp: 210,
    rewardCoins: 85,
    cookTimeSeconds: 5,
  },
  {
    id: "cosmic_spice_fry",
    name: "Cosmic Spice Fry",
    description: "Fiery green-chili & cosmic pepper toss served hot after alien patrol shifts.",
    ingredients: {
      green_chili: 1,
      cosmic_pepper: 1,
      cooking_oil: 1,
    },
    rewardXp: 240,
    rewardCoins: 95,
    cookTimeSeconds: 4,
  },
];

export interface CharacterAbility {
  id: "rex" | "arjun" | "ananya" | "paati" | "kavya" | "mani" | "vikram" | "meera";
  name: string;
  role: string;
  emoji: string;
  color: string;
  perkLabel: string;
  personality: string;
  stunDamageMult: number;
  gatherDoubleChance: number;
  cookRewardMult: number;
  coinBonusMult: number;
  healBonus: number;
}

export const CHARACTER_ABILITIES: CharacterAbility[] = [
  {
    id: "rex",
    name: "Rex",
    role: "Main Protagonist & Lead Astronaut",
    emoji: "🧑‍🚀",
    color: "#38BDF8",
    perkLabel: "+35% Stun & Speed",
    personality: "Earth-to-Moon lead astronaut on a mission with LOSH, Dr. Mitu, and Paati.",
    stunDamageMult: 1.35,
    gatherDoubleChance: 0.2,
    cookRewardMult: 1.1,
    coinBonusMult: 1.15,
    healBonus: 5,
  },
  {
    id: "arjun",
    name: "Arjun",
    role: "Exploration & Combat",
    emoji: "👨‍🚀",
    color: "#38BDF8",
    perkLabel: "+35% Stun Damage",
    personality: "Bold lunar scout who laughs at gravity and defends Paati's kitchen.",
    stunDamageMult: 1.35,
    gatherDoubleChance: 0.1,
    cookRewardMult: 1.0,
    coinBonusMult: 1.1,
    healBonus: 0,
  },
  {
    id: "ananya",
    name: "Ananya",
    role: "Fast Resource Collector",
    emoji: "👩‍🚀",
    color: "#F472B6",
    perkLabel: "45% Double Harvest",
    personality: "Speed-runner who can spot a Crater Onion from orbit.",
    stunDamageMult: 1.05,
    gatherDoubleChance: 0.45,
    cookRewardMult: 1.05,
    coinBonusMult: 1.15,
    healBonus: 0,
  },
  {
    id: "paati",
    name: "Paati",
    role: "Master Chef",
    emoji: "👵",
    color: "#FACC15",
    perkLabel: "+50% Cooking Rewards",
    personality: "Legendary dosa flipper whose Thunglish roasts hit harder than meteors.",
    stunDamageMult: 1.0,
    gatherDoubleChance: 0.15,
    cookRewardMult: 1.5,
    coinBonusMult: 1.1,
    healBonus: 15,
  },
  {
    id: "kavya",
    name: "Kavya",
    role: "Farming & Harvesting",
    emoji: "👩‍🌾",
    color: "#4ADE80",
    perkLabel: "60% Bonus Crop Yield",
    personality: "Hydroponic genius growing juicy tomatoes in pure Moon dust.",
    stunDamageMult: 0.95,
    gatherDoubleChance: 0.6,
    cookRewardMult: 1.15,
    coinBonusMult: 1.0,
    healBonus: 10,
  },
  {
    id: "mani",
    name: "Mani",
    role: "Cooking & Serving",
    emoji: "👨‍🍳",
    color: "#FB923C",
    perkLabel: "+35% Cook Coins & XP",
    personality: "Turbo server who balances six sambar cups in zero gravity.",
    stunDamageMult: 1.0,
    gatherDoubleChance: 0.2,
    cookRewardMult: 1.35,
    coinBonusMult: 1.25,
    healBonus: 0,
  },
  {
    id: "vikram",
    name: "Cmdr. Vikram",
    role: "Engineering & Repair",
    emoji: "🛠️",
    color: "#60A5FA",
    perkLabel: "+45% Stun & Armor",
    personality: "Fixes oxygen valves with duct tape and pure confidence.",
    stunDamageMult: 1.45,
    gatherDoubleChance: 0.1,
    cookRewardMult: 1.0,
    coinBonusMult: 1.15,
    healBonus: 10,
  },
  {
    id: "meera",
    name: "Dr. Meera",
    role: "Research & Crafting",
    emoji: "👩‍🔬",
    color: "#C084FC",
    perkLabel: "+25 Heal & +30% Coins",
    personality: "Turns weird alien crystals into tasty lunar kitchen upgrades.",
    stunDamageMult: 1.1,
    gatherDoubleChance: 0.25,
    cookRewardMult: 1.2,
    coinBonusMult: 1.3,
    healBonus: 25,
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  emoji: string;
  rewardXp: number;
  rewardCoins: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first_dosa", title: "First Lunar Dosa", description: "Complete your first dish at Paati's stove.", emoji: "🥞", rewardXp: 80, rewardCoins: 40 },
  { id: "grade_s_chef", title: "Golden Flip Master", description: "Score an S-Rank in the Interactive Dosa Flip challenge.", emoji: "🏆", rewardXp: 150, rewardCoins: 80 },
  { id: "first_stun", title: "Alien Bouncer", description: "Stun and defeat your first mischievous lunar alien.", emoji: "⚡", rewardXp: 75, rewardCoins: 35 },
  { id: "coin_hunter", title: "Moon Tycoon", description: "Earn 150 or more Lunar Coins in one adventure.", emoji: "🪙", rewardXp: 100, rewardCoins: 50 },
  { id: "gate_racer", title: "Star Gate Pilot", description: "Boost through 3 Zero-G Star Gates.", emoji: "🌀", rewardXp: 90, rewardCoins: 45 },
  { id: "party_star", title: "Party Champion", description: "Complete a Moon Paati Party Mini-Game.", emoji: "🎉", rewardXp: 110, rewardCoins: 55 },
  { id: "collector_pro", title: "Cosmic Pantry", description: "Gather 8+ ingredients across the Moon.", emoji: "🧺", rewardXp: 120, rewardCoins: 60 },
];

export const MISSIONS: MissionDefinition[] = [
  {
    id: "mission_01_first_dosa",
    title: "Paati's First Lunar Dosa",
    thunglishIntro: "Dei astronaut, Moon-ku vandha velaiya paaru da! Greenhouse-la irundhu Starlight Rice, Curry Leaves, apram Crater Onion eduthuttu vaa!",
    englishIntro: "Hey astronaut, focus on why you came to the Moon! Bring Starlight Rice, Curry Leaves, and Crater Onion from the Greenhouse and Crater!",
    mode: "solo",
    objectives: [
      { id: "obj_rice", description: "Collect Starlight Rice in Greenhouse", type: "collect", targetId: "starlight_rice", requiredCount: 1 },
      { id: "obj_curry", description: "Collect Moon Curry Leaves in Greenhouse", type: "collect", targetId: "moon_curry_leaves", requiredCount: 1 },
      { id: "obj_onion", description: "Collect Crater Onion outside in Lunar Crater", type: "collect", targetId: "crater_onion", requiredCount: 1 },
      { id: "obj_cook", description: "Cook Lunar Masala Dosa at Paati's Stove", type: "cook", targetId: "lunar_masala_dosa", requiredCount: 1 },
    ],
    rewardXp: 250,
    rewardCoins: 100,
  },
  {
    id: "mission_02_rasam_rescue",
    title: "Crater Cold & Cosmic Rasam",
    thunglishIntro: "Research Station-la oxygen valve jam aayiduchu! Adha repair pannitu, hot-a oru Astronaut Rasam podu!",
    englishIntro: "The oxygen valve at the Research Station is jammed! Repair it and brew a hot Astronaut Rasam!",
    mode: "solo",
    objectives: [
      { id: "obj_repair", description: "Repair Oxygen Console at Research Station", type: "repair", targetId: "oxygen_console", requiredCount: 1 },
      { id: "obj_tomato", description: "Collect Crater Tomato", type: "collect", targetId: "crater_tomato", requiredCount: 1 },
      { id: "obj_pepper", description: "Collect Cosmic Pepper", type: "collect", targetId: "cosmic_pepper", requiredCount: 1 },
      { id: "obj_cook_rasam", description: "Cook Astronaut Rasam in Kitchen", type: "cook", targetId: "astronaut_rasam", requiredCount: 1 },
    ],
    rewardXp: 350,
    rewardCoins: 140,
  },
];

export const DAILY_WEEKLY_MISSIONS = [
  {
    id: "daily_spice_run",
    cadence: "DAILY" as const,
    title: "Daily Spice Run",
    description: "Harvest 2 ingredients in the Lunar Greenhouse or win 1 Arcade game.",
    rewardXp: 90,
    rewardCoins: 35,
  },
  {
    id: "weekly_alien_patrol",
    cadence: "WEEKLY" as const,
    title: "Weekly Crater Defense",
    description: "Stun 3 mischievous aliens in the Crater Zone or complete 1 Duo Co-op feast.",
    rewardXp: 280,
    rewardCoins: 110,
  },
];

export const THUNGLISH_DIALOGUE: DialogueLine[] = [
  {
    id: "greet_1",
    context: "greeting",
    thunglish: "Vaa kanna! Helmet-a kazhatti vekkama, straight-a kitchen-ku vandhutta pola?",
    english: "Come in, dear! Came straight to the kitchen without even taking off your helmet?",
  },
  {
    id: "greet_2",
    context: "greeting",
    thunglish: "Idhu Moon da, unga ooru bus stand illa! Time-ku saapadu ready pannanum!",
    english: "This is the Moon, not your neighborhood bus stand! We have to cook on time!",
  },
  {
    id: "collect_1",
    context: "collect",
    thunglish: "Ingredient edukkura speed paatha, nee rocket vida fast!",
    english: "At the speed you're grabbing ingredients, you're faster than a rocket!",
  },
  {
    id: "cook_ok_1",
    context: "cook_success",
    thunglish: "Ahaa! Paati sonna recipe-ku Google review thevai illa! Super-a vandhirukku!",
    english: "Aha! Paati's recipe doesn't need a Google review! It came out awesome!",
  },
  {
    id: "cook_chaos_1",
    context: "cook_chaos",
    thunglish: "En kitchen-la chaos panna, un helmet-ku chutney ottidum!",
    english: "If you cause chaos in my kitchen, chutney will stick to your helmet!",
  },
  {
    id: "duo_1",
    context: "duo_banter",
    thunglish: "Rendu perum serndhu vandheenga, aana oruthanum onion kandupidikkala!",
    english: "Both of you came together, yet neither of you found the onion!",
  },
  {
    id: "repair_1",
    context: "repair",
    thunglish: "Bro, gravity illa-nu solli scene podaadha! Oxygen valve-a correct-a fix pannu!",
    english: "Bro, don't make excuses about zero gravity! Fix that oxygen valve properly!",
  },
];

export function calculateLevelFromXp(xp: number): number {
  if (xp < 0) return 1;
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

export function xpForNextLevel(level: number): number {
  return level * level * 100;
}

export function canCookRecipe(
  recipe: RecipeDefinition,
  inventory: Record<string, number>
): { ok: boolean; missing: string[] } {
  const missing: string[] = [];
  for (const [itemId, qty] of Object.entries(recipe.ingredients)) {
    if ((inventory[itemId] ?? 0) < qty) {
      missing.push(itemId);
    }
  }
  return { ok: missing.length === 0, missing };
}

const ROOM_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateRoomCode(randomBytesFn?: (len: number) => Uint8Array): string {
  const bytes = randomBytesFn
    ? randomBytesFn(6)
    : crypto.getRandomValues(new Uint8Array(6));
  let code = "MP-";
  for (let i = 0; i < 6; i++) {
    code += ROOM_ALPHABET[bytes[i] % ROOM_ALPHABET.length];
  }
  return code;
}

export function isValidRoomCode(code: string): boolean {
  return /^MP-[A-HJ-NP-Z2-9]{6}$/.test(code);
}

export function getZoneAtPosition(x: number, z: number): { id: WorldZoneId; label: string } {
  if (Math.hypot(x - 0, z - -7) < 7) return { id: "kitchen", label: "Paati's Kitchen" };
  if (Math.hypot(x - 18, z - -4) < 8.5) return { id: "greenhouse", label: "Lunar Greenhouse" };
  if (Math.hypot(x - -18, z - -4) < 8.5) return { id: "supply_station", label: "Supply Station" };
  if (Math.hypot(x - 18, z - 18) < 9.5) return { id: "alien_territory", label: "Alien Territory" };
  return { id: "crater", label: "Crater Exploration Zone" };
}

export function createInitialAliens(): AlienEnemyState[] {
  return [
    {
      id: "alien_green_1",
      type: "green_patrol",
      name: "Helmeted Zorg",
      position: { x: -4, y: 0, z: 14 },
      homePosition: { x: -4, y: 0, z: 14 },
      rotationY: 0,
      hp: 60,
      maxHp: 60,
      speed: 2.3,
      damage: 10,
      detectRange: 8.5,
      attackRange: 1.9,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
      dropsItemId: "crater_onion",
    },
    {
      id: "alien_purple_1",
      type: "purple_crater",
      name: "Zoomy Blip",
      position: { x: 5, y: 0, z: 19 },
      homePosition: { x: 5, y: 0, z: 19 },
      rotationY: 0,
      hp: 50,
      maxHp: 50,
      speed: 3.6,
      damage: 12,
      detectRange: 9.5,
      attackRange: 1.8,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
      dropsItemId: "green_chili",
    },
    {
      id: "alien_rock_1",
      type: "armored_rock",
      name: "Crater Bouncer",
      position: { x: -15, y: 0, z: 3 },
      homePosition: { x: -15, y: 0, z: 3 },
      rotationY: 0,
      hp: 100,
      maxHp: 100,
      speed: 1.7,
      damage: 16,
      detectRange: 7.5,
      attackRange: 2.1,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
      dropsItemId: "cooking_oil",
    },
    {
      id: "alien_scout_1",
      type: "flying_scout",
      name: "Beeper Drone",
      position: { x: 12, y: 1.4, z: 12 },
      homePosition: { x: 12, y: 1.4, z: 12 },
      rotationY: 0,
      hp: 45,
      maxHp: 45,
      speed: 3.2,
      damage: 9,
      detectRange: 11,
      attackRange: 2.0,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
    },
    {
      id: "alien_guardian_1",
      type: "alien_guardian",
      name: "Chief Masala Boss",
      position: { x: 19, y: 0, z: 19 },
      homePosition: { x: 19, y: 0, z: 19 },
      rotationY: 0,
      hp: 140,
      maxHp: 140,
      speed: 2.1,
      damage: 18,
      detectRange: 10,
      attackRange: 2.4,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
      dropsItemId: "cosmic_pepper",
    },
    // Expanded patrolling alien squads all over the Moon (distance-gated AI for 60 FPS)
    ...[
      ["alien_nw_1", "green_patrol", "Crater Scout Alpha", -42, -36, 70, 2.6, 10, "crater_onion"],
      ["alien_nw_2", "purple_crater", "Neon Nibbler", -68, -58, 60, 3.5, 11, "green_chili"],
      ["alien_ne_1", "flying_scout", "Orbit Wasp", 48, -42, 55, 3.7, 9, "starlight_rice"],
      ["alien_ne_2", "armored_rock", "Basalt Bruiser", 78, -68, 120, 1.9, 15, "cooking_oil"],
      ["alien_sw_1", "green_patrol", "Dust Crawler", -55, 52, 75, 2.5, 11, "crater_tomato"],
      ["alien_sw_2", "alien_guardian", "Rift Sentinel", -92, 88, 165, 2.2, 18, "cosmic_pepper"],
      ["alien_se_1", "purple_crater", "Spice Stalker", 64, 58, 65, 3.8, 12, "green_chili"],
      ["alien_se_2", "armored_rock", "Meteor Golem", 104, 92, 145, 1.8, 17, "roasted_moon_beans"],
      ["alien_for_1", "green_patrol", "Forest Stalker", -18, -165, 85, 2.8, 12, "moon_curry_leaves"],
      ["alien_for_2", "flying_scout", "Canopy Drone", 22, -210, 65, 3.9, 10, "crater_tomato"],
      ["alien_o2_1", "armored_rock", "Dome Wrecker", -190, -180, 150, 2.0, 16, "cooking_oil"],
      ["alien_o2_2", "purple_crater", "Neon Raider", -235, -210, 75, 3.9, 13, "crater_onion"],
      ["alien_vip_1", "flying_scout", "Velvet Viper", 180, -225, 70, 4.0, 11, "cosmic_pepper"],
      ["alien_vip_2", "alien_guardian", "Crown Guard", 215, -270, 180, 2.3, 19, "health_kit"],
      ["alien_mars_1", "armored_rock", "Red Rock Titan", 250, 240, 160, 2.0, 18, "cosmic_pepper"],
      ["alien_east_1", "purple_crater", "Bio Hunter", 290, 12, 95, 3.8, 14, "moon_curry_leaves"],
      ["alien_west_1", "green_patrol", "Monument Guard", -295, -14, 110, 2.5, 14, "starlight_rice"],
      ["alien_south_1", "flying_scout", "Bayou Striker", 12, 235, 80, 3.9, 12, "crater_onion"],
      ["alien_far_nw", "alien_guardian", "Sector Boss Zeta", -340, -260, 220, 2.4, 21, "cosmic_pepper"],
      // Additional aggressive combat squads across mid & outer Moon sectors (44 total aliens!)
      ["alien_bot_01", "flying_scout", "Iron Hornet 01", -28, 32, 85, 4.1, 13, "crater_onion"],
      ["alien_bot_02", "green_patrol", "Plasma Grunt 02", 34, -22, 95, 3.0, 14, "starlight_rice"],
      ["alien_bot_03", "purple_crater", "Void Dasher 03", -38, -12, 80, 4.2, 13, "green_chili"],
      ["alien_bot_04", "armored_rock", "Titan Bot 04", 46, 26, 175, 2.1, 18, "cooking_oil"],
      ["alien_bot_05", "alien_guardian", "Cyber Warlord 05", 0, 68, 240, 2.4, 20, "cosmic_pepper"],
      ["alien_bot_06", "flying_scout", "Sky Viper 06", -85, 18, 90, 4.3, 14, "crater_tomato"],
      ["alien_bot_07", "green_patrol", "Crater Trooper 07", 92, -32, 105, 3.1, 14, "moon_curry_leaves"],
      ["alien_bot_08", "purple_crater", "Shadow Stalker 08", -115, -75, 110, 4.0, 15, "green_chili"],
      ["alien_bot_09", "armored_rock", "Obsidian Mech 09", 128, 72, 190, 2.2, 19, "roasted_moon_beans"],
      ["alien_bot_10", "flying_scout", "Pulse Drone 10", -148, 110, 95, 4.4, 14, "health_kit"],
      ["alien_bot_11", "green_patrol", "Rift Raider 11", 156, -118, 115, 3.2, 15, "starlight_rice"],
      ["alien_bot_12", "purple_crater", "Nebula Ripper 12", -175, -145, 120, 4.2, 16, "crater_onion"],
      ["alien_bot_13", "armored_rock", "Magma Brute 13", 188, 142, 210, 2.2, 20, "cooking_oil"],
      ["alien_bot_14", "alien_guardian", "Overlord Vex 14", -210, 185, 260, 2.5, 22, "cosmic_pepper"],
      ["alien_bot_15", "flying_scout", "Vortex Hawk 15", 225, -175, 105, 4.5, 15, "crater_tomato"],
      ["alien_bot_16", "green_patrol", "Dune Enforcer 16", 268, 92, 125, 3.2, 16, "moon_curry_leaves"],
      ["alien_bot_17", "purple_crater", "Frost Fang 17", -265, -135, 130, 4.3, 17, "green_chili"],
      ["alien_bot_18", "armored_rock", "Goliath Mk-II 18", -310, 125, 230, 2.3, 21, "roasted_moon_beans"],
      ["alien_bot_19", "flying_scout", "Star Assassin 19", 330, -140, 120, 4.6, 17, "health_kit"],
      ["alien_bot_20", "alien_guardian", "Apex Destroyer 20", 355, 215, 310, 2.6, 24, "cosmic_pepper"],
    ].map(([id, type, name, x, z, hp, speed, damage, drop]) => ({
      id: id as string,
      type: type as AlienEnemyState["type"],
      name: name as string,
      position: { x: x as number, y: type === "flying_scout" ? 1.5 : 0, z: z as number },
      homePosition: { x: x as number, y: type === "flying_scout" ? 1.5 : 0, z: z as number },
      rotationY: 0,
      hp: hp as number,
      maxHp: hp as number,
      speed: speed as number,
      damage: damage as number,
      detectRange: type === "flying_scout" ? 13 : 10,
      attackRange: type === "alien_guardian" ? 2.5 : 2.1,
      stunnedUntil: 0,
      defeatedUntil: 0,
      discovered: false,
      dropsItemId: drop as string,
    })),
  ];
}

export * from "./phase7";
export * from "./phase8";
export * from "./phase9";
export * from "./phase10";
export * from "./hunt";
export * from "./world100k";
export * from "./milestones7to9";
export * from "./wildarion";
export * from "./spaceExpansion";
export * from "./indiaWorld";
export * from "./earthCollision";
export * from "./phase13c";
export * from "./indiaBordersData";
export * from "./phase13d";
export * from "./phase13e";
export * from "./phase13f";
export * from "./phase13i";
export * from "./phase13j";
export * from "./phase13k";
export * from "./phase13l";
export * from "./phase13n";
export * from "./phase13o";
export * from "./phase13p";
export * from "./phase13q";
export * from "./sketchfabAssetRegistry";
export * from "./proceduralThreeAssets";
export * from "./gameAssetRegistry";
export * from "./phase13wPhysics";
export * from "./phase13wNavigation";
export * from "./phase13xStory";
export * from "./phase13yAssets";
export * from "./phase13zGraphics";
export * from "./phase13acIntro";
export * from "./phase14_001_005";
export * from "./phase14_006_010";
export * from "./phase14_011_015";
export * from "./phase14_016_020";
export * from "./phase14_021_025";
export * from "./phase14_026_030";
export * from "./phase14_031_035";
export * from "./phase14_036_040";
export * from "./phase14_041_045";
export * from "./phase14_046_050";
export * from "./phase14_051_055";
export * from "./phase14_056_060";
export * from "./phase14_061_065";
export * from "./phase14_066_070";
export * from "./phase14_071_075";
export * from "./phase14_076_080";
export * from "./phase14_081_085";
export * from "./phase14_086_090";
export * from "./phase14_091_095";
export * from "./phase14_096_100";
export * from "./phase14_101_105";
export * from "./phase14_106_110";
export * from "./phase14_111_115";
export * from "./phase14_116_120";
export * from "./phase14_121_125";
export * from "./phase14_126_130";
export * from "./phase14_131_135";
export * from "./phase14_136_140";
export * from "./phase14_141_145";
export * from "./phase14_146_150";
export * from "./phase14_151_155";
export * from "./phase14_156_160";
export * from "./phase14_161_165";
export * from "./phase14_166_170";
export * from "./phase14_171_175";
export * from "./phase14_176_180";
export * from "./phase14_181_185";
export * from "./phase14_186_190";
export * from "./phase14_191_195";
export * from "./phase14_196_200";
export * from "./phase14_201_205";
export * from "./phase14_206_210";
export * from "./phase14_211_215";
export * from "./phase14_216_220";
export * from "./phase14_221_225";
export * from "./phase14_226_230";
export * from "./phase14_231_235";
export * from "./phase14_236_240";
export * from "./phase14_241_245";
export * from "./phase14_246_250";
export * from "./phase14_251_255";
export * from "./phase14_256_260";
export * from "./phase19";
export * from "./phase20_voice";
