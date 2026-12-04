import type {
  DialogueLine,
  MissionDefinition,
  RecipeDefinition,
  AstronautCustomization,
} from "@moon-paati/shared-types";

export const DEFAULT_CUSTOMIZATION: AstronautCustomization = {
  suitColor: "#F4EFE6",
  visorTint: "#DE8435",
  accentColor: "#E40712",
  badge: "DOSA-1",
};

export const INGREDIENT_CATALOG: Record<string, { id: string; name: string; zone: string; color: string }> = {
  starlight_rice: { id: "starlight_rice", name: "Starlight Rice", zone: "Greenhouse", color: "#F4EFE6" },
  moon_curry_leaves: { id: "moon_curry_leaves", name: "Moon Curry Leaves", zone: "Greenhouse", color: "#4ADE80" },
  crater_onion: { id: "crater_onion", name: "Crater Onion", zone: "Lunar Crater", color: "#C084FC" },
  crater_tomato: { id: "crater_tomato", name: "Crater Tomato", zone: "Greenhouse", color: "#F87171" },
  cosmic_pepper: { id: "cosmic_pepper", name: "Cosmic Pepper", zone: "Lunar Crater", color: "#FBBF24" },
  roasted_moon_beans: { id: "roasted_moon_beans", name: "Roasted Moon Beans", zone: "Research Station", color: "#A16207" },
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
