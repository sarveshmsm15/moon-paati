export interface SeasonalWorldEventDef {
  id: string;
  name: string;
  condition: string;
  fairReward: string;
}

export interface DynamicMysteryDef {
  id: string;
  name: string;
  maxStage: number;
  clueSummary: string;
}

export interface RareAlienEncounterDef {
  id: string;
  species: string;
  behaviour: string;
  scientificNote: string;
}

export interface JournalEntryDef {
  id: string;
  category: "Regions" | "Landmarks" | "Species" | "Resources" | "Tech";
  title: string;
}

export interface CompleteMuseumHallDef {
  id: string;
  name: string;
  showcase: string;
}

export const SEASONAL_WORLD_EVENTS: readonly SeasonalWorldEventDef[] = [
  { id: "polar-aurora-surge", name: "Solar Wind Aurora Surge", condition: "Charged Ion Horizon", fairReward: "Aurora Visor Tint" },
  { id: "chennai-monsoon-festival", name: "Chennai Coastal Tide Festival", condition: "Monsoon Rain Showcase", fairReward: "Coastal Atlas Crest" },
];

export const ENVIRONMENTAL_MYSTERIES: readonly DynamicMysteryDef[] = [
  { id: "shackleton-echo-pulse", name: "Shackleton Subsurface Echo", maxStage: 3, clueSummary: "Triangulated 3-point seismic ping." },
  { id: "mare-magnetic-anomaly", name: "Mare Tranquillitatis Flux", maxStage: 3, clueSummary: "Localized basalt dipole mapped." },
];

export const RARE_ALIEN_SPECIES: readonly RareAlienEncounterDef[] = [
  {
    id: "luminous-selenite",
    species: "Luminous Selenite Weaver",
    behaviour: "Peaceful bioluminescent glide near ice vents",
    scientificNote: "Synthesizes light from regolith trace silicon.",
  },
  {
    id: "crystalline-strider",
    species: "Crystalline Ridge Strider",
    behaviour: "Skittish high-leap scout on crater rims",
    scientificNote: "Piezoelectric carapace stores static charge.",
  },
];

export const JOURNAL_CATALOG_ENTRIES: readonly JournalEntryDef[] = [
  { id: "j-tn-chennai", category: "Regions", title: "Tamil Nadu — Chennai Spaceport & City School" },
  { id: "j-shackleton", category: "Landmarks", title: "Shackleton Polar Base & Ice Trench" },
  { id: "j-selenite", category: "Species", title: "Luminous Selenite Weaver" },
  { id: "j-ilmenite", category: "Resources", title: "High-Grade Titanium Ilmenite" },
  { id: "j-asteria", category: "Tech", title: "Asteria Deep-Space Propulsion" },
];

export const COMPLETE_MUSEUM_HALLS: readonly CompleteMuseumHallDef[] = [
  { id: "earth-heritage-hall", name: "36-Region Earth Heritage Hall", showcase: "Regional Artifacts & Photos" },
  { id: "lunar-pioneer-hall", name: "Lunar Pioneer & Spacecraft Wing", showcase: "7-Stage Rocket & Rovers" },
  { id: "alien-artifact-gallery", name: "Ancient Civilisation Gallery", showcase: "Decoded Steles & Prisms" },
  { id: "expedition-photo-wing", name: "Expedition Photography Wing", showcase: "Curated Panoramic Stills" },
];

export interface MoonBatch49State {
  joinedWorldEventIds: string[];
  mysteryStages: Record<string, number>;
  catalogedAlienIds: string[];
  recordedJournalIds: string[];
  curatedHallIds: string[];
}

export function createInitialMoonBatch49State(): MoonBatch49State {
  return {
    joinedWorldEventIds: [],
    mysteryStages: { "shackleton-echo-pulse": 1, "mare-magnetic-anomaly": 0 },
    catalogedAlienIds: [],
    recordedJournalIds: ["j-tn-chennai", "j-shackleton"],
    curatedHallIds: ["earth-heritage-hall"],
  };
}

export function joinSeasonalWorldEvent(state: MoonBatch49State, eventId: string): MoonBatch49State {
  if (!SEASONAL_WORLD_EVENTS.some((e) => e.id === eventId)) return state;
  if (state.joinedWorldEventIds.includes(eventId)) return state;
  return { ...state, joinedWorldEventIds: [...state.joinedWorldEventIds, eventId] };
}

export function investigateMysteryStage(state: MoonBatch49State, mysteryId: string): MoonBatch49State {
  const def = ENVIRONMENTAL_MYSTERIES.find((m) => m.id === mysteryId);
  if (!def) return state;
  const cur = state.mysteryStages[mysteryId] ?? 0;
  if (cur >= def.maxStage) return state;
  return {
    ...state,
    mysteryStages: { ...state.mysteryStages, [mysteryId]: cur + 1 },
  };
}

export function catalogRareAlien(state: MoonBatch49State, alienId: string): MoonBatch49State {
  if (!RARE_ALIEN_SPECIES.some((a) => a.id === alienId)) return state;
  if (state.catalogedAlienIds.includes(alienId)) return state;
  return { ...state, catalogedAlienIds: [...state.catalogedAlienIds, alienId] };
}

export function recordJournalEntry(state: MoonBatch49State, entryId: string): MoonBatch49State {
  if (!JOURNAL_CATALOG_ENTRIES.some((j) => j.id === entryId)) return state;
  if (state.recordedJournalIds.includes(entryId)) return state;
  return { ...state, recordedJournalIds: [...state.recordedJournalIds, entryId] };
}

export function curateMuseumHall(state: MoonBatch49State, hallId: string): MoonBatch49State {
  if (!COMPLETE_MUSEUM_HALLS.some((h) => h.id === hallId)) return state;
  if (state.curatedHallIds.includes(hallId)) return state;
  return { ...state, curatedHallIds: [...state.curatedHallIds, hallId] };
}
