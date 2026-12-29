/**
 * PHASE 13I — SINGLE-PLAYER CHENNAI STORY CAMPAIGN, DISCOVERY JOURNAL & ACHIEVEMENTS
 * Pure TypeScript, zero-DOM-dependency core reused by /earth and Vitest.
 * Keeps Phase 13F–13H multiplayer intact behind NEXT_PUBLIC_MULTIPLAYER_ENABLED (default false).
 */

export function isMultiplayerEnabled(rawFlag?: string | null): boolean {
  const val = rawFlag ?? (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_MULTIPLAYER_ENABLED : undefined);
  return String(val ?? "").trim().toLowerCase() === "true";
}

// ============================================================================
// 1. CONNECTED 3-CHAPTER SINGLE-PLAYER CHENNAI STORY CAMPAIGN
// ============================================================================

export type ChennaiMissionCategory =
  | "story"
  | "exploration"
  | "npc"
  | "food"
  | "bus"
  | "school"
  | "mall"
  | "weather"
  | "time";

export interface ChennaiStoryChapterDef {
  id: string;
  number: 1 | 2 | 3;
  title: string;
  subtitle: string;
}

export interface ChennaiMissionDef {
  id: string;
  chapter: 1 | 2 | 3;
  title: string;
  description: string;
  category: ChennaiMissionCategory;
  targetDistrict: string;
  objectiveText: string;
  requiresMissionId?: string;
  optional?: boolean;
  rewardXp: number;
  rewardBadge?: string;
}

export const CHENNAI_STORY_CHAPTERS: ChennaiStoryChapterDef[] = [
  {
    id: "ch1_life",
    number: 1,
    title: "Life in Chennai",
    subtitle: "Explore Adyar, visit local shops, enter City School, and meet LOSH.",
  },
  {
    id: "ch2_city",
    number: 2,
    title: "Explore the City",
    subtitle: "Ride the Anna Salai bus, visit T. Nagar Mall, taste local chai, and discover landmarks.",
  },
  {
    id: "ch3_journey",
    number: 3,
    title: "Prepare for the Next Journey",
    subtitle: "Reach Guindy Research Park, brief Dr. Mitu, and proceed to Wildarion Spaceport.",
  },
];

export const CHENNAI_CAMPAIGN_MISSIONS: ChennaiMissionDef[] = [
  // Chapter 1 — Life in Chennai
  {
    id: "m1_adyar_walk",
    chapter: 1,
    title: "Morning Walk in Adyar",
    description: "Step outside Rex's Adyar Home and explore the neighbourhood lane.",
    category: "exploration",
    targetDistrict: "adyar",
    objectiveText: "Discover Rex's Adyar Home or Adyar Degree Chai Corner.",
    rewardXp: 35,
  },
  {
    id: "m1_chai_stop",
    chapter: 1,
    title: "First Cup at the Chai Stall",
    description: "Visit Adyar Degree Chai Corner and order a hot drink or snack.",
    category: "food",
    targetDistrict: "adyar",
    objectiveText: "Place and collect an order from any tea stall.",
    requiresMissionId: "m1_adyar_walk",
    optional: true,
    rewardXp: 40,
  },
  {
    id: "m1_school_losh",
    chapter: 1,
    title: "Meet LOSH at City School",
    description: "Head to City School Campus and speak with LOSH in the School Library.",
    category: "school",
    targetDistrict: "school",
    objectiveText: "Complete LOSH's first-meeting sequence at City School Library.",
    requiresMissionId: "m1_adyar_walk",
    rewardXp: 75,
    rewardBadge: "School Scholar",
  },
  // Chapter 2 — Explore the City
  {
    id: "m2_bus_ride",
    chapter: 2,
    title: "Ride the Anna Salai Bus",
    description: "Wait at an Anna Salai bus stop, board a stopped bus, and complete a trip.",
    category: "bus",
    targetDistrict: "mylapore",
    objectiveText: "Board the city bus and exit safely at a destination stop.",
    requiresMissionId: "m1_school_losh",
    rewardXp: 60,
    rewardBadge: "City Commuter",
  },
  {
    id: "m2_tnagar_mall",
    chapter: 2,
    title: "Explore T. Nagar Mall",
    description: "Discover T. Nagar Bazaar and walk inside the 3-floor shopping mall.",
    category: "mall",
    targetDistrict: "tnagar",
    objectiveText: "Discover T. Nagar Mall or place a Food Court order.",
    requiresMissionId: "m1_school_losh",
    rewardXp: 65,
  },
  {
    id: "m2_rain_walk",
    chapter: 2,
    title: "Monsoon Moment",
    description: "Explore Chennai outdoors while rain is falling.",
    category: "weather",
    targetDistrict: "mylapore",
    objectiveText: "Be active outdoors during rain (rain intensity >= 20%).",
    optional: true,
    rewardXp: 50,
  },
  {
    id: "m2_night_lights",
    chapter: 2,
    title: "Chennai After Dark",
    description: "Observe Anna Salai streetlights glowing at night.",
    category: "time",
    targetDistrict: "mylapore",
    objectiveText: "Explore Chennai between 7:00 PM and 5:00 AM.",
    optional: true,
    rewardXp: 50,
  },
  // Chapter 3 — Prepare for the Next Journey
  {
    id: "m3_research_park",
    chapter: 3,
    title: "Briefing at Guindy Research Park",
    description: "Travel north to Guindy Research Park and meet the Wildarion scientists.",
    category: "story",
    targetDistrict: "research",
    objectiveText: "Discover Guindy Research Park.",
    requiresMissionId: "m2_tnagar_mall",
    rewardXp: 85,
  },
  {
    id: "m3_spaceport",
    chapter: 3,
    title: "Report to Wildarion Spaceport",
    description: "Reach the Launch Complex on the OMR corridor to prepare for /campaign.",
    category: "story",
    targetDistrict: "spaceport",
    objectiveText: "Discover Wildarion Spaceport Launch Complex.",
    requiresMissionId: "m3_research_park",
    rewardXp: 120,
    rewardBadge: "Astronaut Candidate",
  },
];

export type MissionStatus = "locked" | "available" | "completed";

export function getMissionStatus(
  mission: ChennaiMissionDef,
  completedMissionIds: string[]
): MissionStatus {
  if (completedMissionIds.includes(mission.id)) return "completed";
  if (mission.requiresMissionId && !completedMissionIds.includes(mission.requiresMissionId)) {
    return "locked";
  }
  return "available";
}

// ============================================================================
// 2. DISCOVERABLE CHENNAI LANDMARKS (IDEMPOTENT SINGLE-AWARD)
// ============================================================================

export interface ChennaiDiscoveryDef {
  id: string;
  name: string;
  districtId: string;
  category: "residential" | "school" | "mall" | "temple" | "railway" | "bus_stop" | "tea_shop" | "viewpoint" | "science";
  x: number;
  z: number;
  radius: number;
  description: string;
  rewardXp: number;
  fictional?: boolean;
}

export const CHENNAI_DISCOVERIES: ChennaiDiscoveryDef[] = [
  { id: "disc_home", name: "Rex's Adyar Home", districtId: "adyar", category: "residential", x: 26, z: 110, radius: 18, description: "Rex's family home along the quiet Adyar lane (fictional landmark).", rewardXp: 20, fictional: true },
  { id: "disc_chai", name: "Adyar Degree Chai Corner", districtId: "adyar", category: "tea_shop", x: -18, z: 56, radius: 16, description: "Neighbourhood degree coffee & ginger tea stall (fictional business).", rewardXp: 25, fictional: true },
  { id: "disc_bus_adyar", name: "Adyar Bus Stop", districtId: "adyar", category: "bus_stop", x: -12, z: 45, radius: 15, description: "Southern stop along the Anna Salai bus corridor.", rewardXp: 20, fictional: true },
  { id: "disc_school", name: "City School Campus", districtId: "school", category: "school", x: -110, z: -48, radius: 26, description: "Multi-room school where Rex meets LOSH in the library (fictional school).", rewardXp: 35, fictional: true },
  { id: "disc_mylapore", name: "Mylapore Cultural Square", districtId: "mylapore", category: "temple", x: 0, z: -120, radius: 26, description: "Heritage plaza inspired by Mylapore temple streets & fountain square.", rewardXp: 30 },
  { id: "disc_tnagar_mall", name: "T. Nagar Shopping Mall", districtId: "tnagar", category: "mall", x: 146, z: -42, radius: 28, description: "Three-floor walkable mall with fictional shops and 2F food court.", rewardXp: 35, fictional: true },
  { id: "disc_central", name: "Chennai Central Hub", districtId: "central", category: "railway", x: 142, z: -182, radius: 28, description: "Metro park & railway station precinct inspired by Chennai Central.", rewardXp: 35 },
  { id: "disc_marina", name: "Marina Beach Promenade", districtId: "marina", category: "viewpoint", x: 210, z: -85, radius: 30, description: "Golden Coromandel shoreline overlooking the Bay of Bengal.", rewardXp: 40 },
  { id: "disc_research", name: "Guindy Research Park", districtId: "research", category: "science", x: 0, z: -320, radius: 28, description: "Wildarion bio-aerospace lab led by Dr. Mitu (fictional facility).", rewardXp: 45, fictional: true },
  { id: "disc_spaceport", name: "Wildarion Spaceport Pad", districtId: "spaceport", category: "science", x: 0, z: -430, radius: 34, description: "Launch complex connecting Rex's Earth journey to /campaign (fictional).", rewardXp: 60, fictional: true },
];

export function checkProximityDiscoveries(
  x: number,
  z: number,
  alreadyDiscoveredIds: string[]
): ChennaiDiscoveryDef | null {
  for (const d of CHENNAI_DISCOVERIES) {
    if (alreadyDiscoveredIds.includes(d.id)) continue;
    if (Math.hypot(x - d.x, z - d.z) <= d.radius) {
      return d;
    }
  }
  return null;
}

// ============================================================================
// 3. MEANINGFUL NPC DIALOGUES & GRADUAL LOSH FOLLOW-UPS
// ============================================================================

export interface NpcDialogueEntry {
  id: string;
  npcName: string;
  role: string;
  requiresLoshMet?: boolean;
  line: string;
  replyChoice: string;
  followUp: string;
}

export const CHENNAI_NPC_DIALOGUES: NpcDialogueEntry[] = [
  {
    id: "dlg_murugan",
    npcName: "Master Murugan",
    role: "Tea Stall Vendor",
    line: "Early morning breeze and fresh ginger decoction — nothing starts Chennai better, Rex!",
    replyChoice: "Ask about T. Nagar",
    followUp: "Hop on the Anna Salai bus at the junction; T. Nagar Mall's Food Court opens late morning.",
  },
  {
    id: "dlg_raman",
    npcName: "Officer Raman",
    role: "School Security",
    line: "Welcome back to City School. Head down the main corridor if you're looking for the library.",
    replyChoice: "Ask about Science Fair",
    followUp: "Teams are signing up in Classroom 10-B this week!",
  },
  {
    id: "dlg_mitu",
    npcName: "Dr. Mitu",
    role: "Lead Researcher",
    line: "Your telemetry instincts are sharp, Rex. Explore the city first, then report to the Launch Complex.",
    replyChoice: "Ask about the Moon mission",
    followUp: "Once you complete Earth training at /campaign, lunar orbit awaits!",
  },
  {
    id: "dlg_losh_followup_1",
    npcName: "LOSH",
    role: "Classmate & Partner",
    requiresLoshMet: true,
    line: "Ever since we met in the School Library, I can't stop sketching rover wheels in my notebook!",
    replyChoice: "Suggest visiting T. Nagar Mall",
    followUp: "Let's check out Orbit Arcade & Books on the first floor and grab filter coffee upstairs!",
  },
  {
    id: "dlg_losh_followup_2",
    npcName: "LOSH",
    role: "Classmate & Partner",
    requiresLoshMet: true,
    line: "Seeing the Anna Salai streetlights flicker on at sunset makes Chennai feel like a movie.",
    replyChoice: "Promise to stay in touch from orbit",
    followUp: "You better send me a photo of Earth from the Moon, Astronaut Rex!",
  },
];

// ============================================================================
// 4. ACHIEVEMENTS (REAL CONDITION-DRIVEN, ZERO FREE UNLOCKS)
// ============================================================================

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  discoveredIds: string[];
  visitedDistricts: string[];
  completedOrdersCount: number;
  busTripsCompleted: number;
  exploredInRain: boolean;
  exploredAtNight: boolean;
  loshMet: boolean;
}

export const CHENNAI_ACHIEVEMENTS: AchievementDef[] = [
  { id: "ach_first_disc", title: "First Chennai Discovery", description: "Discover your first landmark in Chennai.", check: (c) => c.discoveredIds.length >= 1 },
  { id: "ach_city_exp", title: "City Explorer", description: "Discover 5 or more Chennai landmarks.", check: (c) => c.discoveredIds.length >= 5 },
  { id: "ach_first_bus", title: "First Bus Journey", description: "Complete a trip aboard the Anna Salai City Bus.", check: (c) => c.busTripsCompleted >= 1 },
  { id: "ach_tea_stall", title: "Tea Stall Visitor", description: "Collect an order from a Chennai tea stall or food court.", check: (c) => c.completedOrdersCount >= 1 },
  { id: "ach_mall_exp", title: "Mall Explorer", description: "Discover T. Nagar Shopping Mall.", check: (c) => c.discoveredIds.includes("disc_tnagar_mall") },
  { id: "ach_school_exp", title: "School Explorer", description: "Discover City School Campus and meet LOSH.", check: (c) => c.discoveredIds.includes("disc_school") && c.loshMet },
  { id: "ach_rain_exp", title: "Rain Explorer", description: "Explore outdoor Chennai during rainfall.", check: (c) => c.exploredInRain },
  { id: "ach_night_exp", title: "Night Explorer", description: "Explore Chennai streets after sunset.", check: (c) => c.exploredAtNight },
  { id: "ach_dist_exp", title: "Chennai District Explorer", description: "Visit 6 distinct Chennai districts.", check: (c) => c.visitedDistricts.length >= 6 },
];

export function evaluateUnlockedAchievements(ctx: AchievementContext): AchievementDef[] {
  return CHENNAI_ACHIEVEMENTS.filter((a) => a.check(ctx));
}

// ============================================================================
// 5. VERSIONED SINGLE-PLAYER JOURNAL SAVE (PRESERVES ALL EARLIER SAVES)
// ============================================================================

export const JOURNAL_STORAGE_KEY = "moonpaati_chennai_journal_v1";

export interface PersistedChennaiJournal {
  version: 1;
  discoveredIds: string[];
  visitedDistricts: string[];
  completedMissionIds: string[];
  talkedDialogueIds: string[];
  unlockedAchievementIds: string[];
  exploredInRain: boolean;
  exploredAtNight: boolean;
  totalDiscoveryXp: number;
}

export const INITIAL_CHENNAI_JOURNAL: PersistedChennaiJournal = {
  version: 1,
  discoveredIds: [],
  visitedDistricts: ["adyar"],
  completedMissionIds: [],
  talkedDialogueIds: [],
  unlockedAchievementIds: [],
  exploredInRain: false,
  exploredAtNight: false,
  totalDiscoveryXp: 0,
};

export function migratePersistedJournal(raw: unknown): PersistedChennaiJournal {
  if (!raw || typeof raw !== "object") {
    return {
      ...INITIAL_CHENNAI_JOURNAL,
      discoveredIds: [],
      visitedDistricts: ["adyar"],
      completedMissionIds: [],
      talkedDialogueIds: [],
      unlockedAchievementIds: [],
    };
  }
  const o = raw as Partial<PersistedChennaiJournal>;
  const strArr = (x: unknown): string[] =>
    Array.isArray(x) ? Array.from(new Set(x.filter((i): i is string => typeof i === "string"))) : [];
  return {
    version: 1,
    discoveredIds: strArr(o.discoveredIds),
    visitedDistricts: strArr(o.visitedDistricts).length > 0 ? strArr(o.visitedDistricts) : ["adyar"],
    completedMissionIds: strArr(o.completedMissionIds),
    talkedDialogueIds: strArr(o.talkedDialogueIds),
    unlockedAchievementIds: strArr(o.unlockedAchievementIds),
    exploredInRain: Boolean(o.exploredInRain),
    exploredAtNight: Boolean(o.exploredAtNight),
    totalDiscoveryXp: typeof o.totalDiscoveryXp === "number" && o.totalDiscoveryXp >= 0 ? Math.floor(o.totalDiscoveryXp) : 0,
  };
}
