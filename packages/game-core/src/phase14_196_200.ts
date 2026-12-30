export type PrivacyLevel = "private" | "friends" | "public";

export interface FriendComparisonEntry {
  id: string;
  callsign: string;
  badgesCount: number;
  discoveriesCount: number;
}

export interface SpectatorCameraPreset {
  id: string;
  name: string;
  targetEvent: string;
}

export interface MissionSuggestionEntry {
  id: string;
  title: string;
  region: string;
  moderationStatus: "Pending Moderation" | "Approved";
}

export interface CoopPuzzleDef {
  id: string;
  name: string;
  soloMode: string;
  coopMode: string;
}

export interface CalendarEventDef {
  id: string;
  title: string;
  windowLabel: string;
  kind: "Challenge" | "Expansion" | "Science";
}

export const FRIEND_COMPARISON_PRESETS: readonly FriendComparisonEntry[] = [
  { id: "fr-mitu", callsign: "Dr. Mitu (Studio)", badgesCount: 4, discoveriesCount: 18 },
  { id: "fr-gautham", callsign: "Gautham Ops", badgesCount: 3, discoveriesCount: 14 },
];

export const SPECTATOR_CAMERAS: readonly SpectatorCameraPreset[] = [
  { id: "trackside-sweep", name: "Trackside Sweep Cam", targetEvent: "Shackleton Rover Race" },
  { id: "orbital-chase", name: "Orbital Chase Cam", targetEvent: "Spacecraft Flight Trial" },
  { id: "cockpit-telemetry", name: "Cockpit Telemetry Feed", targetEvent: "Speedrun Sprint" },
];

export const COOP_PUZZLES: readonly CoopPuzzleDef[] = [
  {
    id: "harmonic-prism-lock",
    name: "Harmonic Prism Alignment",
    soloMode: "Timed Mirror Relay",
    coopMode: "Dual Simultaneous Beam",
  },
  {
    id: "thermal-relay-bridge",
    name: "Cryo-Thermal Conduit Bridge",
    soloMode: "Automated Drone Hold",
    coopMode: "Synchronized Valve Turn",
  },
];

export const COMMUNITY_CALENDAR_EVENTS: readonly CalendarEventDef[] = [
  { id: "cal-eclipse", title: "Lunar Eclipse Science Window", windowLabel: "Week 1 • Archived", kind: "Science" },
  { id: "cal-polar-race", title: "Shackleton Rover Grand Prix", windowLabel: "Week 2 • Open", kind: "Challenge" },
  { id: "cal-part-i", title: "Part I: Live-Ops & Optimization", windowLabel: "Upcoming", kind: "Expansion" },
];

export interface MoonBatch40State {
  privacyLevel: PrivacyLevel;
  activeSpectatorCamId: string | null;
  suggestions: MissionSuggestionEntry[];
  solvedPuzzleIds: string[];
  bookmarkedCalendarIds: string[];
}

export function createInitialMoonBatch40State(): MoonBatch40State {
  return {
    privacyLevel: "friends",
    activeSpectatorCamId: null,
    suggestions: [
      {
        id: "sug-1",
        title: "Nilgiris Mountain Observatory Supply Run",
        region: "Tamil Nadu",
        moderationStatus: "Approved",
      },
    ],
    solvedPuzzleIds: [],
    bookmarkedCalendarIds: ["cal-polar-race"],
  };
}

export function setComparisonPrivacy(state: MoonBatch40State, level: PrivacyLevel): MoonBatch40State {
  return { ...state, privacyLevel: level };
}

export function setSpectatorCamera(state: MoonBatch40State, camId: string | null): MoonBatch40State {
  if (camId !== null && !SPECTATOR_CAMERAS.some((c) => c.id === camId)) return state;
  return { ...state, activeSpectatorCamId: camId };
}

export function submitMissionSuggestion(
  state: MoonBatch40State,
  title: string,
  region: string
): MoonBatch40State {
  const cleanTitle = title.trim();
  if (!cleanTitle) return state;
  const entry: MissionSuggestionEntry = {
    id: `sug-${state.suggestions.length + 1}`,
    title: cleanTitle,
    region: region.trim() || "Lunar Polar Base",
    moderationStatus: "Pending Moderation",
  };
  return { ...state, suggestions: [entry, ...state.suggestions] };
}

export function solveCoopPuzzle(state: MoonBatch40State, puzzleId: string): MoonBatch40State {
  if (!COOP_PUZZLES.some((p) => p.id === puzzleId)) return state;
  if (state.solvedPuzzleIds.includes(puzzleId)) return state;
  return { ...state, solvedPuzzleIds: [...state.solvedPuzzleIds, puzzleId] };
}

export function toggleCalendarReminder(state: MoonBatch40State, eventId: string): MoonBatch40State {
  if (!COMMUNITY_CALENDAR_EVENTS.some((e) => e.id === eventId)) return state;
  const exists = state.bookmarkedCalendarIds.includes(eventId);
  return {
    ...state,
    bookmarkedCalendarIds: exists
      ? state.bookmarkedCalendarIds.filter((id) => id !== eventId)
      : [...state.bookmarkedCalendarIds, eventId],
  };
}
