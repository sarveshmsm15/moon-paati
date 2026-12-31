export interface JourneyMonthDef {
  month: number;
  title: string;
  goal: string;
}

export interface MasteryRankDef {
  rank: number;
  title: string;
  requirement: string;
}

export interface RegionalDiscoveryDef {
  id: string;
  regionName: string;
  landmark: string;
}

export interface LegendaryCollectionDef {
  id: string;
  name: string;
  challenge: string;
}

export interface AlienTechSetDef {
  id: string;
  name: string;
  storyUnlock: string;
}

const INDIAN_36_REGIONS = [
  "Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana", "Maharashtra",
  "Gujarat", "Rajasthan", "Goa", "Madhya Pradesh", "Chhattisgarh", "Odisha",
  "West Bengal", "Bihar", "Jharkhand", "Uttar Pradesh", "Uttarakhand", "Himachal Pradesh",
  "Punjab", "Haryana", "Assam", "Arunachal Pradesh", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Sikkim", "Tripura", "Delhi NCT", "Jammu & Kashmir",
  "Ladakh", "Puducherry", "Chandigarh", "Andaman & Nicobar", "Lakshadweep", "Dadra & Nagar Haveli",
] as const;

export const JOURNEY_36_MONTHS: readonly JourneyMonthDef[] = Array.from({ length: 36 }, (_, idx) => ({
  month: idx + 1,
  title: `Month ${idx + 1}: ${idx < 12 ? "Earth & Atlas" : idx < 24 ? "Lunar Expansion" : "Deep Space Horizon"}`,
  goal: `Complete Milestone ${idx + 1} (Zero Real-Time Wait)`,
}));

export const ASTRONAUT_36_RANKS: readonly MasteryRankDef[] = Array.from({ length: 36 }, (_, idx) => ({
  rank: idx + 1,
  title: idx < 12 ? `Cadet Tier ${idx + 1}` : idx < 24 ? `Commander Tier ${idx - 11}` : `Wildarion Legend ${idx - 23}`,
  requirement: `Skill & Discovery Mastery Level ${idx + 1}`,
}));

export const REGIONAL_36_DISCOVERIES: readonly RegionalDiscoveryDef[] = INDIAN_36_REGIONS.map((reg, idx) => ({
  id: `reg-disc-${idx + 1}`,
  regionName: reg,
  landmark: `${reg} Heritage Observatory`,
}));

export const LEGENDARY_COLLECTIONS: readonly LegendaryCollectionDef[] = [
  { id: "shackleton-eternal-peak", name: "Peak of Eternal Light Prism", challenge: "Polar Ridge Survey" },
  { id: "marina-deep-trench", name: "Marina Coastal Telemetry Relic", challenge: "Chennai Coastal Scan" },
  { id: "monolith-echo-ring", name: "Ancient Harmonic Ring", challenge: "Vault Multi-Stage Lock" },
];

export const ALIEN_TECH_SETS: readonly AlienTechSetDef[] = [
  { id: "harmonic-resonator", name: "Harmonic Frequency Resonator", storyUnlock: "Reveals Alien Relay Origin" },
  { id: "zero-g-lattice", name: "Zero-G Structural Lattice", storyUnlock: "Unlocks Lightweight Hull Plating" },
  { id: "void-lens-array", name: "Deep-Space Void Lens", storyUnlock: "Maps Outer Solar Beacons" },
];

export interface MoonBatch46State {
  completedJourneyMonths: number[];
  unlockedMasteryRank: number;
  discoveredRegionalIds: string[];
  collectedLegendaryIds: string[];
  unlockedAlienTechIds: string[];
}

export function createInitialMoonBatch46State(): MoonBatch46State {
  return {
    completedJourneyMonths: [1],
    unlockedMasteryRank: 1,
    discoveredRegionalIds: ["reg-disc-1"],
    collectedLegendaryIds: [],
    unlockedAlienTechIds: [],
  };
}

export function completeJourneyMonth(state: MoonBatch46State, month: number): MoonBatch46State {
  if (month < 1 || month > 36 || state.completedJourneyMonths.includes(month)) return state;
  return { ...state, completedJourneyMonths: [...state.completedJourneyMonths, month] };
}

export function advanceMasteryRank(state: MoonBatch46State): MoonBatch46State {
  if (state.unlockedMasteryRank >= 36) return state;
  return { ...state, unlockedMasteryRank: state.unlockedMasteryRank + 1 };
}

export function collectRegionalDiscovery(state: MoonBatch46State, discId: string): MoonBatch46State {
  if (!REGIONAL_36_DISCOVERIES.some((d) => d.id === discId)) return state;
  if (state.discoveredRegionalIds.includes(discId)) return state;
  return { ...state, discoveredRegionalIds: [...state.discoveredRegionalIds, discId] };
}

export function collectLegendaryItem(state: MoonBatch46State, itemId: string): MoonBatch46State {
  if (!LEGENDARY_COLLECTIONS.some((l) => l.id === itemId)) return state;
  if (state.collectedLegendaryIds.includes(itemId)) return state;
  return { ...state, collectedLegendaryIds: [...state.collectedLegendaryIds, itemId] };
}

export function unlockAlienTechItem(state: MoonBatch46State, techId: string): MoonBatch46State {
  if (!ALIEN_TECH_SETS.some((a) => a.id === techId)) return state;
  if (state.unlockedAlienTechIds.includes(techId)) return state;
  return { ...state, unlockedAlienTechIds: [...state.unlockedAlienTechIds, techId] };
}
