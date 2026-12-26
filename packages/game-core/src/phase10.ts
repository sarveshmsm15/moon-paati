export interface PlanetaryDestinationDef {
  id: string;
  name: string;
  emoji: string;
  atmosphere: string;
  accent: string;
  bg: string;
  resource: string;
  objective: string;
  rewardCoins: number;
  rewardXp: number;
  rewardTickets: number;
  difficulty: "Easy" | "Normal" | "Hard" | "Expert";
}

export const PLANETARY_DESTINATIONS: PlanetaryDestinationDef[] = [
  { id: "planet_mars", name: "Mars Research Colony", emoji: "🔴", atmosphere: "Rust Dust & Thin CO2", accent: "#F97316", bg: "#431407", resource: "Red Oxide Core", objective: "Calibrate solar arrays & harvest iron soil.", rewardCoins: 85, rewardXp: 120, rewardTickets: 18, difficulty: "Easy" },
  { id: "planet_europa", name: "Europa Underwater Station", emoji: "🌊", atmosphere: "Sub-Ice Cryo Ocean", accent: "#22D3EE", bg: "#083344", resource: "Cryo Hydro Crystal", objective: "Scan thermal vents beneath the ice shelf.", rewardCoins: 115, rewardXp: 155, rewardTickets: 24, difficulty: "Normal" },
  { id: "planet_mining", name: "Abandoned Lunar Mine", emoji: "⛏️", atmosphere: "Low-G Regolith Shaft", accent: "#FACC15", bg: "#291706", resource: "Helium-3 Canister", objective: "Recover sealed ore crates from Shaft B.", rewardCoins: 95, rewardXp: 135, rewardTickets: 20, difficulty: "Normal" },
  { id: "planet_deepspace", name: "Deep-Space Outpost", emoji: "🛰️", atmosphere: "Zero-G Starfield", accent: "#38BDF8", bg: "#0C4A6E", resource: "Quantum Relay Chip", objective: "Align dish receivers & download star maps.", rewardCoins: 130, rewardXp: 175, rewardTickets: 28, difficulty: "Hard" },
  { id: "planet_jungle", name: "Alien Jungle World", emoji: "🌴", atmosphere: "Bioluminescent Spores", accent: "#4ADE80", bg: "#052E16", resource: "Starlight Spice Pod", objective: "Sample glowing flora without waking spores.", rewardCoins: 145, rewardXp: 195, rewardTickets: 30, difficulty: "Hard" },
  { id: "planet_frozen", name: "Frozen Ice Planet", emoji: "❄️", atmosphere: "Polar Aurora Blizzard", accent: "#93C5FD", bg: "#1E1B4B", resource: "Glacier Diamond", objective: "Rescue ice core probes before whiteout.", rewardCoins: 165, rewardXp: 215, rewardTickets: 34, difficulty: "Expert" },
  { id: "planet_asteroid", name: "Asteroid Mining Belt", emoji: "☄️", atmosphere: "Micro-G Rock Drift", accent: "#E879F9", bg: "#2E1065", resource: "Platinum Meteor Shard", objective: "Secure drifting ore nodes with cargo tether.", rewardCoins: 185, rewardXp: 240, rewardTickets: 38, difficulty: "Expert" },
];

export interface BotUpgradeDef {
  id: string;
  name: string;
  emoji: string;
  cost: number;
  effect: string;
}

export const BOT_VIPE_UPGRADES: BotUpgradeDef[] = [
  { id: "bot_radar", name: "Deep Cave Radar", emoji: "📡", cost: 70, effect: "Highlights nearest unexplored Hidden Cave." },
  { id: "bot_magnet", name: "Coin Pulse Helper", emoji: "🧲", cost: 110, effect: "+15 bonus Lunar Coins per scan sweep." },
  { id: "bot_turbo", name: "Bio-Energy Charger", emoji: "⚡", cost: 150, effect: "Restores suit HP & stun energy on scan." },
];

export const BOT_VIPE_TIPS: Array<{ id: string; label: string; reply: string }> = [
  { id: "tip_cook", label: "Cooking Tip", reply: "Hit SPACE right inside the green S-RANK band at Paati's stove, then tap every floating topping!" },
  { id: "tip_money", label: "Fast Coins", reply: "Accept Express Deliveries to O2 Mega City or ride the Ferris Wheel for quick coins & park tickets!" },
  { id: "tip_pets", label: "Rare Pets", reply: "Two rare companions hide in outer Hidden Caves: Moon Jellyfish (SW) and Starlight Dragon (NW)!" },
  { id: "tip_joke", label: "Space Joke", reply: "Why did the dosa float away from Paati's tawa? Because it couldn't resist zero-G-hee! 😄" },
];
