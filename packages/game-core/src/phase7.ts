export type NpcCategory =
  | "citizen"
  | "alien_tourist"
  | "customer"
  | "delivery_worker"
  | "engineer"
  | "scientist"
  | "security"
  | "traveller";

export interface LivingNpcDef {
  id: string;
  name: string;
  category: NpcCategory;
  roleLabel: string;
  emoji: string;
  color: string;
  home: [number, number, number];
  patrolRadius: number;
  speed: number;
  greeting: string;
  requestItemId?: string;
  rewardCoins: number;
  rewardXp: number;
}

export const LIVING_NPCS: LivingNpcDef[] = [
  {
    id: "npc_citizen_ravi",
    name: "Ravi",
    category: "citizen",
    roleLabel: "Moon Citizen",
    emoji: "🧑‍🚀",
    color: "#38BDF8",
    home: [4.5, 0, -2.5],
    patrolRadius: 3.4,
    speed: 0.55,
    greeting: "Smells like hot ghee dosa! This base beats Earth traffic any day!",
    requestItemId: "starlight_rice",
    rewardCoins: 35,
    rewardXp: 45,
  },
  {
    id: "npc_tourist_zuzu",
    name: "Zuzu",
    category: "alien_tourist",
    roleLabel: "Alien Tourist",
    emoji: "👽",
    color: "#C084FC",
    home: [10.5, 0, 8.2],
    patrolRadius: 4.0,
    speed: 0.7,
    greeting: "Beep-boop! I traveled 4 parsecs just to try Crater Onion chutney!",
    requestItemId: "crater_onion",
    rewardCoins: 45,
    rewardXp: 60,
  },
  {
    id: "npc_cust_priya",
    name: "Priya",
    category: "customer",
    roleLabel: "VIP Customer",
    emoji: "👩",
    color: "#FACC15",
    home: [-4.5, 0, -4.8],
    patrolRadius: 2.5,
    speed: 0.45,
    greeting: "One crispy masala dosa extra spicy, please! I'm tipping big!",
    requestItemId: "moon_curry_leaves",
    rewardCoins: 40,
    rewardXp: 50,
  },
  {
    id: "npc_courier_arun",
    name: "Arun-X",
    category: "delivery_worker",
    roleLabel: "Express Courier",
    emoji: "🛵",
    color: "#FB923C",
    home: [11.5, 0, -4.5],
    patrolRadius: 3.8,
    speed: 0.9,
    greeting: "Orders are flying to O2 Mega City — grab the Delivery Scooter!",
    rewardCoins: 30,
    rewardXp: 40,
  },
  {
    id: "npc_eng_bala",
    name: "Bala",
    category: "engineer",
    roleLabel: "Base Engineer",
    emoji: "👷",
    color: "#60A5FA",
    home: [-13.5, 0, -1.8],
    patrolRadius: 3.2,
    speed: 0.5,
    greeting: "Oxygen relay spikes again! Check the Lab console circuit grid.",
    requestItemId: "cooking_oil",
    rewardCoins: 50,
    rewardXp: 65,
  },
  {
    id: "npc_sci_nina",
    name: "Dr. Nina",
    category: "scientist",
    roleLabel: "Bio-Scientist",
    emoji: "👩‍🔬",
    color: "#4ADE80",
    home: [13.5, 0, -8.0],
    patrolRadius: 3.0,
    speed: 0.48,
    greeting: "Low-G tomatoes grew 30% sweeter after watering!",
    requestItemId: "crater_tomato",
    rewardCoins: 42,
    rewardXp: 55,
  },
  {
    id: "npc_sec_kiran",
    name: "Guard Kiran",
    category: "security",
    roleLabel: "Security Chief",
    emoji: "🛡️",
    color: "#F87171",
    home: [-1.5, 0, 10.5],
    patrolRadius: 4.5,
    speed: 0.65,
    greeting: "Aliens spotted near Crater Zone — keep your stun tool charged!",
    rewardCoins: 45,
    rewardXp: 60,
  },
  {
    id: "npc_trav_mira",
    name: "Mira",
    category: "traveller",
    roleLabel: "Space Traveller",
    emoji: "🧳",
    color: "#F472B6",
    home: [2.5, 0, -12.5],
    patrolRadius: 3.6,
    speed: 0.58,
    greeting: "Have you flown out to Persian Oasis City or Japanese Temple yet?",
    requestItemId: "green_chili",
    rewardCoins: 55,
    rewardXp: 70,
  },
];

export type MissionDifficulty = "Easy" | "Normal" | "Hard" | "Expert" | "Legendary";

export type InfiniteMissionCategory =
  | "cooking"
  | "delivery"
  | "farming"
  | "collection"
  | "alien"
  | "repair"
  | "exploration";

export interface GeneratedMission {
  id: string;
  title: string;
  category: InfiniteMissionCategory;
  difficulty: MissionDifficulty;
  description: string;
  destination: [number, number, number];
  destinationLabel: string;
  objectiveType: "collect" | "cook" | "deliver" | "stun" | "repair" | "irrigate" | "visit";
  requiredCount: number;
  timeLimitSec?: number;
  rewardXp: number;
  rewardCoins: number;
  emoji: string;
}

const DIFF_MULT: Record<MissionDifficulty, number> = {
  Easy: 1.0,
  Normal: 1.35,
  Hard: 1.75,
  Expert: 2.25,
  Legendary: 3.0,
};

const MISSION_DESTS: Array<{ label: string; pos: [number, number, number] }> = [
  { label: "O2 Mega City (NW)", pos: [-290, 0, -280] },
  { label: "VIP Moon City (NE)", pos: [240, 0, -320] },
  { label: "Moon Forest (N)", pos: [0, 0, -295] },
  { label: "Persian Oasis City (SE)", pos: [420, 0, 185] },
  { label: "Cyber City 2099 (SW)", pos: [-400, 0, 390] },
  { label: "Japanese Temple (NE)", pos: [415, 0, -395] },
  { label: "Dockside Harbor (NW)", pos: [-420, 0, -200] },
  { label: "Lunar Golf Club (E)", pos: [205, 0, -85] },
  { label: "Hover Race Arena (W)", pos: [-215, 0, 75] },
  { label: "Crystal Observatory (S)", pos: [0, 0, 415] },
];

const DIFFS: MissionDifficulty[] = ["Easy", "Normal", "Hard", "Expert", "Legendary"];

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function generateInfiniteMission(seed: number): GeneratedMission {
  const r1 = seededRand(seed);
  const r2 = seededRand(seed + 17);
  const r3 = seededRand(seed + 43);
  const difficulty = DIFFS[Math.min(4, Math.floor(r1 * 5))];
  const mult = DIFF_MULT[difficulty];
  const dest = MISSION_DESTS[Math.floor(r2 * MISSION_DESTS.length)];

  const templates: Array<Omit<GeneratedMission, "id" | "difficulty" | "rewardXp" | "rewardCoins">> = [
    {
      title: `Express Feast to ${dest.label}`,
      category: "delivery",
      description: `Reach ${dest.label} before the hot-box cools down!`,
      destination: dest.pos,
      destinationLabel: dest.label,
      objectiveType: "deliver",
      requiredCount: 1,
      timeLimitSec: difficulty === "Legendary" ? 90 : 120,
      emoji: "🚚",
    },
    {
      title: `Harvest Surge at Greenhouse`,
      category: "farming",
      description: `Water or harvest ${Math.ceil(1 + r3 * 2)} fresh hydroponic crops in the Greenhouse.`,
      destination: [18, 0, -4],
      destinationLabel: "Lunar Greenhouse",
      objectiveType: "irrigate",
      requiredCount: 1,
      emoji: "🌱",
    },
    {
      title: `Crater Patrol Bounty`,
      category: "alien",
      description: `Stun ${difficulty === "Easy" ? 1 : difficulty === "Normal" ? 2 : 3} mischievous aliens threatening base routes.`,
      destination: [18, 0, 18],
      destinationLabel: "Alien Territory",
      objectiveType: "stun",
      requiredCount: difficulty === "Easy" ? 1 : difficulty === "Normal" ? 2 : 3,
      emoji: "⚡",
    },
    {
      title: `Expedition: ${dest.label}`,
      category: "exploration",
      description: `Scout ${dest.label} to map new lunar trade coordinates.`,
      destination: dest.pos,
      destinationLabel: dest.label,
      objectiveType: "visit",
      requiredCount: 1,
      emoji: "🧭",
    },
    {
      title: `Paati's ${difficulty} Cooking Order`,
      category: "cooking",
      description: `Complete the 3-phase Zero-G cooking challenge at Paati's Kitchen stove!`,
      destination: [1.8, 0, -7.2],
      destinationLabel: "Paati's Kitchen",
      objectiveType: "cook",
      requiredCount: 1,
      emoji: "🥞",
    },
    {
      title: `Emergency O2 Relay Check`,
      category: "repair",
      description: `Restore or verify the power circuit grid at the Sci-Fi Research Lab.`,
      destination: [-18, 0, -4],
      destinationLabel: "Sci-Fi Research Lab",
      objectiveType: "repair",
      requiredCount: 1,
      emoji: "🔌",
    },
  ];

  const tpl = templates[Math.floor(r3 * templates.length)];
  return {
    ...tpl,
    id: `inf_${seed}_${tpl.category}`,
    difficulty,
    rewardXp: Math.round(95 * mult),
    rewardCoins: Math.round(55 * mult),
  };
}

export interface LunarEventDef {
  id: string;
  title: string;
  emoji: string;
  description: string;
  durationSec: number;
  accent: string;
  rewardXp: number;
  rewardCoins: number;
  waypoint: [number, number, number];
}

export const LUNAR_EVENTS: LunarEventDef[] = [
  { id: "evt_meteor", title: "Meteor Shower", emoji: "☄️", description: "Shining lunar shards falling near Crater Zone! Clear the sky & collect bonus coins!", durationSec: 45, accent: "#F59E0B", rewardXp: 140, rewardCoins: 90, waypoint: [0, 0, 18] },
  { id: "evt_invasion", title: "Alien Snack Raid", emoji: "👾", description: "Mischievous aliens are eyeing Paati's dosas! Stun them fast!", durationSec: 50, accent: "#A855F7", rewardXp: 170, rewardCoins: 110, waypoint: [18, 0, 18] },
  { id: "evt_festival", title: "Lunar Food Festival", emoji: "🎆", description: "Double tips & joyful crowds around Paati's Kitchen & Night Food Stall!", durationSec: 60, accent: "#FACC15", rewardXp: 150, rewardCoins: 120, waypoint: [62, 0, -50] },
  { id: "evt_power", title: "Grid Power Flicker", emoji: "⚡", description: "Visit the Sci-Fi Research Lab to stabilize the relay grid!", durationSec: 55, accent: "#38BDF8", rewardXp: 160, rewardCoins: 100, waypoint: [-18, 0, -4] },
  { id: "evt_oxygen", title: "O2 Reserve Alert", emoji: "🫧", description: "Boost oxygen valves at the Research Lab for a hero bonus!", durationSec: 50, accent: "#7DD3FC", rewardXp: 155, rewardCoins: 95, waypoint: [-18, 0, -4] },
  { id: "evt_crystal", title: "Rare Crystal Bloom", emoji: "💎", description: "Glowing moon crystals appeared near the Crystal Observatory!", durationSec: 60, accent: "#E879F9", rewardXp: 190, rewardCoins: 130, waypoint: [0, 0, 415] },
  { id: "evt_bot", title: "Robot Tune-Up Rush", emoji: "🤖", description: "Check on Delivery Bot at Paati's Express Bay for instant bonus XP!", durationSec: 40, accent: "#FB923C", rewardXp: 130, rewardCoins: 85, waypoint: [9.2, 0, -1.8] },
  { id: "evt_pest", title: "Greenhouse Pest Buzz", emoji: "🐛", description: "Protect the hydroponic bays in the Lunar Greenhouse!", durationSec: 45, accent: "#4ADE80", rewardXp: 150, rewardCoins: 95, waypoint: [18, 0, -4] },
  { id: "evt_vip_comp", title: "VIP Cooking Showdown", emoji: "🏆", description: "Cook your crispest dosa at Paati's stove for VIP festival judges!", durationSec: 60, accent: "#FDE047", rewardXp: 210, rewardCoins: 150, waypoint: [1.8, 0, -7.2] },
  { id: "evt_rescue", title: "Lost Probe Ping", emoji: "🛰️", description: "Signal pinged near Moon Forest! Fly out to recover data!", durationSec: 65, accent: "#6EE7B7", rewardXp: 200, rewardCoins: 140, waypoint: [0, 0, -295] },
];

export interface RestaurantUpgradeDef {
  id: string;
  name: string;
  emoji: string;
  description: string;
  cost: number;
  revenuePerClaim: number;
  reputationGain: number;
}

export const RESTAURANT_UPGRADES: RestaurantUpgradeDef[] = [
  { id: "upg_tawa", name: "Turbo Solar Tawa", emoji: "🔥", description: "Heats 2× faster and boosts kitchen reputation.", cost: 80, revenuePerClaim: 25, reputationGain: 10 },
  { id: "upg_robot_chef", name: "Robo Sous-Chef", emoji: "🤖", description: "Automates prep and increases hot-food tips.", cost: 160, revenuePerClaim: 55, reputationGain: 20 },
  { id: "upg_o2_stall", name: "O2 Mega City Kiosk", emoji: "🏙️", description: "Opens a satellite Paati Dosa stall in O2 Mega City!", cost: 240, revenuePerClaim: 85, reputationGain: 30 },
  { id: "upg_vip_lounge", name: "VIP Moon Penthouse Lounge", emoji: "👑", description: "Luxury rooftop dining attracting high-tipping VIPs.", cost: 340, revenuePerClaim: 120, reputationGain: 45 },
];
