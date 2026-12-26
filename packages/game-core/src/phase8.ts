export interface ParkRideDef {
  id: string;
  name: string;
  emoji: string;
  category: "thrill" | "family" | "water" | "arcade";
  description: string;
  durationSec: number;
  ticketReward: number;
  coinReward: number;
  xpReward: number;
  color: string;
}

export const PARK_RIDES: ParkRideDef[] = [
  { id: "ride_coaster", name: "Lunar Roller Coaster", emoji: "🎢", category: "thrill", description: "Launch through zero-G loops above the craters!", durationSec: 8, ticketReward: 25, coinReward: 35, xpReward: 65, color: "#E879F9" },
  { id: "ride_ferris", name: "Giant Moon Ferris Wheel", emoji: "🎡", category: "family", description: "Panoramic orbit views over Earth and every city.", durationSec: 7, ticketReward: 18, coinReward: 25, xpReward: 50, color: "#38BDF8" },
  { id: "ride_trampoline", name: "Zero-G Trampoline", emoji: "🤸", category: "family", description: "1/6th gravity super-bounce high into the stars!", durationSec: 6, ticketReward: 16, coinReward: 22, xpReward: 45, color: "#4ADE80" },
  { id: "ride_bumper", name: "Astro Bumper Cars", emoji: "🚗", category: "thrill", description: "Bounce off alien drivers for combo points!", durationSec: 7, ticketReward: 22, coinReward: 30, xpReward: 55, color: "#F59E0B" },
  { id: "ride_carousel", name: "Space Carousel", emoji: "🎠", category: "family", description: "Glowing cosmic ponies spinning under neon stars.", durationSec: 6, ticketReward: 15, coinReward: 20, xpReward: 40, color: "#F472B6" },
  { id: "ride_swing", name: "Flying Swing Ride", emoji: "🪽", category: "thrill", description: "Soar above the amusement plaza in orbit swings!", durationSec: 7, ticketReward: 20, coinReward: 28, xpReward: 52, color: "#60A5FA" },
  { id: "ride_water", name: "Lunar Water Slides", emoji: "🛝", category: "water", description: "Splash down low-G glowing hydro tubes!", durationSec: 6, ticketReward: 21, coinReward: 30, xpReward: 54, color: "#22D3EE" },
  { id: "ride_hovertrack", name: "Hoverboard Track", emoji: "🛹", category: "thrill", description: "Carve tight banked neon corners at max speed.", durationSec: 7, ticketReward: 24, coinReward: 34, xpReward: 60, color: "#FACC15" },
  { id: "ride_arcade", name: "Arcade Gaming Centre", emoji: "🕹️", category: "arcade", description: "Retro lunar high-score cabinets for extra tickets!", durationSec: 6, ticketReward: 28, coinReward: 26, xpReward: 48, color: "#A78BFA" },
  { id: "ride_obs", name: "Observation Wheel", emoji: "🔭", category: "family", description: "Spot distant Mars Diorama & Earth rise calmly.", durationSec: 7, ticketReward: 17, coinReward: 24, xpReward: 46, color: "#6EE7B7" },
];

export type PetRarity = "Common" | "Uncommon" | "Rare" | "Epic" | "Legendary";

export interface PetSpeciesDef {
  id: string;
  species: string;
  category: string;
  emoji: string;
  color: string;
  rarity: PetRarity;
  personality: "Playful" | "Curious" | "Sleepy" | "Brave" | "Friendly" | "Mischievous";
  adoptCost: number;
  caveExclusive?: boolean;
  perk: string;
}

export const PET_CATALOG: PetSpeciesDef[] = [
  { id: "pet_dog", species: "Lunar Rover Dog", category: "Dog", emoji: "🐶", color: "#F59E0B", rarity: "Common", personality: "Playful", adoptCost: 60, perk: "+10% Happiness Aura" },
  { id: "pet_cat", species: "Starlight Cat", category: "Cat", emoji: "🐱", color: "#F472B6", rarity: "Common", personality: "Curious", adoptCost: 60, perk: "Spots nearby coins" },
  { id: "pet_rabbit", species: "Crater Bunny", category: "Rabbit", emoji: "🐰", color: "#F8FAFC", rarity: "Uncommon", personality: "Friendly", adoptCost: 85, perk: "Low-G hop cheerleader" },
  { id: "pet_bird", species: "Nebula Owl", category: "Bird", emoji: "🦉", color: "#38BDF8", rarity: "Uncommon", personality: "Brave", adoptCost: 95, perk: "Scouts cave signals" },
  { id: "pet_robo", species: "Mini Robo-Pup", category: "Robot", emoji: "🤖", color: "#94A3B8", rarity: "Rare", personality: "Playful", adoptCost: 130, perk: "+15% Park Tickets" },
  { id: "pet_fox", species: "Crystal Fox", category: "Fox", emoji: "🦊", color: "#FB923C", rarity: "Epic", personality: "Mischievous", adoptCost: 180, perk: "+20% Harvest Luck" },
  { id: "pet_jelly", species: "Moon Jellyfish", category: "Alien", emoji: "🪼", color: "#C084FC", rarity: "Epic", personality: "Sleepy", adoptCost: 0, caveExclusive: true, perk: "Found inside Crystal Caves!" },
  { id: "pet_dragon", species: "Starlight Dragon", category: "Fantasy", emoji: "🐉", color: "#4ADE80", rarity: "Legendary", personality: "Brave", adoptCost: 0, caveExclusive: true, perk: "Found in Legendary Ruins!" },
];

export interface OwnedPet {
  uid: string;
  speciesId: string;
  name: string;
  happiness: number; // 0..100
  energy: number;    // 0..100
  level: number;
}

export interface HomeStyleDef {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  defaultColor: string;
  description: string;
}

export const HOME_STYLES: HomeStyleDef[] = [
  { id: "pod", name: "Small Lunar Pod", emoji: "🛸", cost: 0, defaultColor: "#E2E8F0", description: "Starter cozy pressurized dome home." },
  { id: "glass", name: "Futuristic Glass House", emoji: "🏡", cost: 120, defaultColor: "#7DD3FC", description: "Panoramic glass walls facing Earth!" },
  { id: "villa", name: "Luxury Moon Villa", emoji: "🏛️", cost: 220, defaultColor: "#FDE68A", description: "Spacious golden terrace villa." },
  { id: "crystal", name: "Underground Crystal Home", emoji: "💎", cost: 260, defaultColor: "#E879F9", description: "Glowing amethyst cavern retreat." },
  { id: "apartment", name: "Modern Space Apartment", emoji: "🏢", cost: 180, defaultColor: "#93C5FD", description: "Sleek minimalist skyline loft." },
  { id: "observatory", name: "Observatory Home", emoji: "🔭", cost: 340, defaultColor: "#6EE7B7", description: "Rooftop stargazing dome estate." },
];

export interface FurnitureDef {
  id: string;
  name: string;
  emoji: string;
  coinCost: number;
  ticketCost: number;
  color: string;
  height: number;
}

export const FURNITURE_CATALOG: FurnitureDef[] = [
  { id: "bed", name: "Cloud Bed", emoji: "🛏️", coinCost: 25, ticketCost: 0, color: "#93C5FD", height: 0.7 },
  { id: "sofa", name: "Neon Sofa", emoji: "🛋️", coinCost: 30, ticketCost: 0, color: "#C084FC", height: 0.85 },
  { id: "table", name: "Dining Table", emoji: "🪑", coinCost: 20, ticketCost: 0, color: "#F59E0B", height: 0.75 },
  { id: "lamp", name: "Star Lamp", emoji: "💡", coinCost: 15, ticketCost: 10, color: "#FEF08A", height: 1.5 },
  { id: "tv", name: "Holo TV", emoji: "📺", coinCost: 40, ticketCost: 15, color: "#38BDF8", height: 1.3 },
  { id: "plant", name: "Moon Plant", emoji: "🪴", coinCost: 18, ticketCost: 0, color: "#4ADE80", height: 1.1 },
  { id: "pet_bed", name: "Cozy Pet Bed", emoji: "🐾", coinCost: 22, ticketCost: 12, color: "#F472B6", height: 0.35 },
  { id: "aquarium", name: "Zero-G Aquarium", emoji: "🐠", coinCost: 55, ticketCost: 25, color: "#22D3EE", height: 1.45 },
  { id: "kitchen", name: "Mini Stove", emoji: "🍳", coinCost: 45, ticketCost: 15, color: "#FB923C", height: 1.0 },
  { id: "trophy", name: "Gold Trophy", emoji: "🏆", coinCost: 0, ticketCost: 30, color: "#FACC15", height: 1.1 },
];

export interface PlacedFurniture {
  uid: string;
  itemId: string;
  gx: number; // 0..4
  gz: number; // 0..4
  rot: number; // 0..3 (90 deg)
}

export interface ExpeditionSiteDef {
  id: string;
  name: string;
  kind: "cave" | "meteor" | "ruins" | "crystal_chamber" | "pet_habitat";
  rarity: PetRarity;
  emoji: string;
  pos: [number, number, number];
  rewardCoins: number;
  rewardTickets: number;
  rewardXp: number;
  artefact: string;
  grantsPetSpeciesId?: string;
}

function seeded01(seed: number): number {
  const x = Math.sin(seed * 91.7 + 41.3) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Deterministic seeded hidden caves, crash sites & treasure chests across the outer toroidal Moon ring.
 * Carefully placed away from existing cities & landmarks.
 */
export function generateExpeditionSites(seed = 2026): ExpeditionSiteDef[] {
  const bases: Array<{
    name: string;
    kind: ExpeditionSiteDef["kind"];
    rarity: PetRarity;
    emoji: string;
    pos: [number, number, number];
    artefact: string;
    grantsPetSpeciesId?: string;
  }> = [
    { name: "Whispering Crystal Cave", kind: "crystal_chamber", rarity: "Epic", emoji: "💎", pos: [-470, 0, 120], artefact: "Amethyst Moon Shard", grantsPetSpeciesId: "pet_jelly" },
    { name: "Starfall Meteor Crater", kind: "meteor", rarity: "Rare", emoji: "☄️", pos: [305, 0, 445], artefact: "Iridium Core Fragment" },
    { name: "Ancient Alien Vault", kind: "ruins", rarity: "Legendary", emoji: "🏛️", pos: [-260, 0, -475], artefact: "Golden Dosa Monolith", grantsPetSpeciesId: "pet_dragon" },
    { name: "Hidden Sapphire Cavern", kind: "cave", rarity: "Uncommon", emoji: "🕳️", pos: [480, 0, -145], artefact: "Frost Quartz Lantern" },
    { name: "Lost Rover Wreckage", kind: "meteor", rarity: "Common", emoji: "🛸", pos: [145, 0, 470], artefact: "Apollo Tea Thermos" },
    { name: "Echoing Pet Sanctuary Cave", kind: "pet_habitat", rarity: "Rare", emoji: "🪼", pos: [-485, 0, -415], artefact: "Bioluminescent Collar" },
  ];

  const multMap: Record<PetRarity, number> = {
    Common: 1.0,
    Uncommon: 1.4,
    Rare: 1.9,
    Epic: 2.5,
    Legendary: 3.4,
  };

  return bases.map((b, i) => {
    const jitterX = Math.round((seeded01(seed + i * 11) - 0.5) * 18);
    const jitterZ = Math.round((seeded01(seed + i * 17) - 0.5) * 18);
    const m = multMap[b.rarity];
    return {
      ...b,
      id: `exp_site_${i + 1}`,
      pos: [b.pos[0] + jitterX, 0, b.pos[2] + jitterZ],
      rewardCoins: Math.round(55 * m),
      rewardTickets: Math.round(18 * m),
      rewardXp: Math.round(95 * m),
    };
  });
}

export const AMUSEMENT_PARK_POS: [number, number, number] = [145, 0, -210];
export const PET_WORLD_POS: [number, number, number] = [-140, 0, -215];
export const HOME_PLOT_POS: [number, number, number] = [-105, 0, 245];
