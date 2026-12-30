export interface WeeklyChallengeDef {
  id: string;
  name: string;
  rewardTitle: string;
  noDailyFomo: true;
}

export interface SeasonalEventDef {
  id: string;
  name: string;
  season: string;
  archivedReplayable: true;
}

export interface AchievementBadgeDef {
  id: string;
  name: string;
  category: "Exploration" | "Research" | "Mastery" | "Campaign";
}

export interface ExpeditionStats {
  distanceKm: number;
  discoveriesCount: number;
  missionsCompleted: number;
  roverKm: number;
  spacecraftFlights: number;
}

export const WEEKLY_CHALLENGES: readonly WeeklyChallengeDef[] = [
  { id: "polar-crater-tour", name: "Polar Crater Waypoint Tour", rewardTitle: "Polar Pathfinder", noDailyFomo: true },
  { id: "bharat-south-survey", name: "Southern States Atlas Sync", rewardTitle: "Atlas Chronicler", noDailyFomo: true },
];

export const SEASONAL_EVENTS: readonly SeasonalEventDef[] = [
  { id: "monsoon-earth-horizon", name: "Chennai Monsoon Horizon", season: "Archive S1", archivedReplayable: true },
  { id: "lunar-solstice-glow", name: "Lunar Solstice Illumination", season: "Archive S2", archivedReplayable: true },
];

export const ACHIEVEMENT_BADGES: readonly AchievementBadgeDef[] = [
  { id: "pioneer-badge", name: "Shackleton Pioneer", category: "Exploration" },
  { id: "scientist-badge", name: "Dr. Mitu Research Fellow", category: "Research" },
  { id: "ace-pilot-badge", name: "Orbital Ace Pilot", category: "Mastery" },
  { id: "atlas-master-badge", name: "36-Region Atlas Laureate", category: "Campaign" },
];

export const PROFILE_EMBLEM_COLORS: readonly { id: string; name: string; hex: string }[] = [
  { id: "amber", name: "Wildarion Gold", hex: "#F59E0B" },
  { id: "cyan", name: "Orbital Cyan", hex: "#38BDF8" },
  { id: "emerald", name: "Chennai Emerald", hex: "#10B981" },
];

export interface MoonBatch39State {
  completedWeeklyIds: string[];
  replayedSeasonalIds: string[];
  profileCallsign: string;
  profileTitle: string;
  profileEmblemHex: string;
  unlockedBadgeIds: string[];
  stats: ExpeditionStats;
}

export function createInitialMoonBatch39State(): MoonBatch39State {
  return {
    completedWeeklyIds: [],
    replayedSeasonalIds: [],
    profileCallsign: "Commander Rex",
    profileTitle: "Wildarion Astronaut",
    profileEmblemHex: "#F59E0B",
    unlockedBadgeIds: ["pioneer-badge"],
    stats: {
      distanceKm: 18.4,
      discoveriesCount: 12,
      missionsCompleted: 9,
      roverKm: 6.2,
      spacecraftFlights: 3,
    },
  };
}

export function completeWeeklyChallenge(state: MoonBatch39State, challengeId: string): MoonBatch39State {
  if (!WEEKLY_CHALLENGES.some((c) => c.id === challengeId)) return state;
  if (state.completedWeeklyIds.includes(challengeId)) return state;
  return { ...state, completedWeeklyIds: [...state.completedWeeklyIds, challengeId] };
}

export function replaySeasonalEvent(state: MoonBatch39State, eventId: string): MoonBatch39State {
  if (!SEASONAL_EVENTS.some((e) => e.id === eventId)) return state;
  if (state.replayedSeasonalIds.includes(eventId)) return state;
  return { ...state, replayedSeasonalIds: [...state.replayedSeasonalIds, eventId] };
}

export function updatePlayerProfileCard(
  state: MoonBatch39State,
  callsign: string,
  title: string,
  emblemHex: string
): MoonBatch39State {
  return {
    ...state,
    profileCallsign: callsign.trim() || state.profileCallsign,
    profileTitle: title.trim() || state.profileTitle,
    profileEmblemHex: emblemHex,
  };
}

export function unlockAchievementBadge(state: MoonBatch39State, badgeId: string): MoonBatch39State {
  if (!ACHIEVEMENT_BADGES.some((b) => b.id === badgeId)) return state;
  if (state.unlockedBadgeIds.includes(badgeId)) return state;
  return { ...state, unlockedBadgeIds: [...state.unlockedBadgeIds, badgeId] };
}

export function recordExpeditionStat(
  state: MoonBatch39State,
  key: keyof ExpeditionStats,
  delta: number
): MoonBatch39State {
  return {
    ...state,
    stats: {
      ...state.stats,
      [key]: Number((state.stats[key] + delta).toFixed(1)),
    },
  };
}
