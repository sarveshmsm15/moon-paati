/**
 * PHASE 13J — MISSION EVENT MANAGER, 3D BEACON TARGETS, COMPASS & ACHIEVEMENT PROGRESS
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, EarthWorldScene, and Vitest.
 * Connects existing Phase 13I CHENNAI_CAMPAIGN_MISSIONS directly to real gameplay events.
 */

import {
  CHENNAI_CAMPAIGN_MISSIONS,
  evaluateUnlockedAchievements,
  getMissionStatus,
  type ChennaiMissionDef,
  type PersistedChennaiJournal,
} from "./phase13i";

export type MissionEventType =
  | "PLAYER_DISCOVERED_LOCATION"
  | "PLAYER_COLLECTED_FOOD_ORDER"
  | "PLAYER_COMPLETED_BUS_JOURNEY"
  | "PLAYER_MET_LOSH_SCHOOL"
  | "PLAYER_ENTERED_BUILDING"
  | "PLAYER_COMPLETED_DIALOGUE"
  | "WEATHER_EXPLORED_RAIN"
  | "TIME_EXPLORED_NIGHT";

export interface MissionEvent {
  type: MissionEventType;
  targetId?: string;
}

export interface MissionEventContext {
  journal: PersistedChennaiJournal;
  completedOrdersCount: number;
  busTripsCompleted: number;
  loshMet: boolean;
}

export interface MissionEventResult {
  nextJournal: PersistedChennaiJournal;
  newlyCompletedMissionIds: string[];
  newlyUnlockedAchievementIds: string[];
}

export function processMissionEvent(
  event: MissionEvent,
  ctx: MissionEventContext
): MissionEventResult {
  const prev = ctx.journal;
  const completedSet = new Set(prev.completedMissionIds);
  const newlyCompletedMissionIds: string[] = [];

  let nextRain = prev.exploredInRain;
  let nextNight = prev.exploredAtNight;
  if (event.type === "WEATHER_EXPLORED_RAIN") nextRain = true;
  if (event.type === "TIME_EXPLORED_NIGHT") nextNight = true;

  const tryComplete = (missionId: string) => {
    const def = CHENNAI_CAMPAIGN_MISSIONS.find((m) => m.id === missionId);
    if (!def) return;
    if (completedSet.has(missionId)) return;
    if (getMissionStatus(def, Array.from(completedSet)) !== "available") return;
    completedSet.add(missionId);
    newlyCompletedMissionIds.push(missionId);
  };

  switch (event.type) {
    case "PLAYER_DISCOVERED_LOCATION":
      if (event.targetId === "disc_home" || event.targetId === "disc_chai") {
        tryComplete("m1_adyar_walk");
      }
      if (event.targetId === "disc_tnagar_mall") {
        tryComplete("m2_tnagar_mall");
      }
      if (event.targetId === "disc_research") {
        tryComplete("m3_research_park");
      }
      if (event.targetId === "disc_spaceport") {
        tryComplete("m3_spaceport");
      }
      break;
    case "PLAYER_COLLECTED_FOOD_ORDER":
      tryComplete("m1_chai_stop");
      break;
    case "PLAYER_MET_LOSH_SCHOOL":
      tryComplete("m1_school_losh");
      break;
    case "PLAYER_COMPLETED_BUS_JOURNEY":
      tryComplete("m2_bus_ride");
      break;
    case "PLAYER_ENTERED_BUILDING":
      if (event.targetId === "mall") {
        tryComplete("m2_tnagar_mall");
      }
      break;
    case "WEATHER_EXPLORED_RAIN":
      tryComplete("m2_rain_walk");
      break;
    case "TIME_EXPLORED_NIGHT":
      tryComplete("m2_night_lights");
      break;
    case "PLAYER_COMPLETED_DIALOGUE":
      break;
  }

  let rewardXpDelta = 0;
  for (const id of newlyCompletedMissionIds) {
    const m = CHENNAI_CAMPAIGN_MISSIONS.find((x) => x.id === id);
    if (m) rewardXpDelta += m.rewardXp;
  }

  const nextAchSet = new Set(prev.unlockedAchievementIds);
  const unlockedDefs = evaluateUnlockedAchievements({
    discoveredIds: prev.discoveredIds,
    visitedDistricts: prev.visitedDistricts,
    completedOrdersCount: ctx.completedOrdersCount,
    busTripsCompleted: ctx.busTripsCompleted,
    exploredInRain: nextRain,
    exploredAtNight: nextNight,
    loshMet: ctx.loshMet,
  });
  const newlyUnlockedAchievementIds: string[] = [];
  for (const a of unlockedDefs) {
    if (!nextAchSet.has(a.id)) {
      nextAchSet.add(a.id);
      newlyUnlockedAchievementIds.push(a.id);
    }
  }

  return {
    nextJournal: {
      ...prev,
      completedMissionIds: Array.from(completedSet),
      unlockedAchievementIds: Array.from(nextAchSet),
      exploredInRain: nextRain,
      exploredAtNight: nextNight,
      totalDiscoveryXp: prev.totalDiscoveryXp + rewardXpDelta,
    },
    newlyCompletedMissionIds,
    newlyUnlockedAchievementIds,
  };
}

// ============================================================================
// 2. ACTIVE MISSION 3D WORLD BEACONS & TARGET RESOLUTION
// ============================================================================

export interface MissionTargetCoord {
  missionId: string;
  label: string;
  x: number;
  z: number;
  color: string;
  insideBuildingId?: string;
}

export const MISSION_TARGET_COORDS: Record<string, MissionTargetCoord> = {
  m1_adyar_walk: { missionId: "m1_adyar_walk", label: "Adyar Chai Corner", x: -18, z: 56, color: "#f59e0b" },
  m1_chai_stop: { missionId: "m1_chai_stop", label: "Adyar Degree Chai", x: -18, z: 56, color: "#fb923c" },
  m1_school_losh: { missionId: "m1_school_losh", label: "City School (LOSH)", x: -110, z: -48, color: "#ec4899", insideBuildingId: "school" },
  m2_bus_ride: { missionId: "m2_bus_ride", label: "Adyar Bus Stop", x: -12, z: 45, color: "#06b6d4" },
  m2_tnagar_mall: { missionId: "m2_tnagar_mall", label: "T. Nagar Mall", x: 146, z: -42, color: "#a855f7", insideBuildingId: "mall" },
  m2_rain_walk: { missionId: "m2_rain_walk", label: "Mylapore Square", x: 0, z: -120, color: "#38bdf8" },
  m2_night_lights: { missionId: "m2_night_lights", label: "Anna Salai Plaza", x: 0, z: -120, color: "#facc15" },
  m3_research_park: { missionId: "m3_research_park", label: "Guindy Research Park", x: 0, z: -320, color: "#22c55e" },
  m3_spaceport: { missionId: "m3_spaceport", label: "Wildarion Spaceport", x: 0, z: -430, color: "#38bdf8" },
};

export function getActiveStoryMission(completedMissionIds: string[]): ChennaiMissionDef | null {
  for (const m of CHENNAI_CAMPAIGN_MISSIONS) {
    if (m.optional) continue;
    if (getMissionStatus(m, completedMissionIds) === "available") return m;
  }
  return null;
}

// ============================================================================
// 3. COMPASS BEARING & DISTANCE FORMATTING
// ============================================================================

export function computeCompassBearing(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number
): { angleDeg: number; cardinal: string; distanceM: number } {
  const dx = toX - fromX;
  const dz = toZ - fromZ;
  const distanceM = Math.hypot(dx, dz);
  // In Three.js: North = -Z, East = +X, South = +Z, West = -X
  const rad = Math.atan2(dx, -dz);
  const angleDeg = ((rad * 180) / Math.PI + 360) % 360;
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  const cardinal = dirs[Math.round(angleDeg / 45) % 8];
  return { angleDeg, cardinal, distanceM };
}

export function formatDistanceLabel(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

// ============================================================================
// 4. REAL ACHIEVEMENT PROGRESS COUNTERS
// ============================================================================

export function getAchievementProgress(
  achievementId: string,
  ctx: {
    discoveredIds: string[];
    visitedDistricts: string[];
    completedOrdersCount: number;
    busTripsCompleted: number;
    exploredInRain: boolean;
    exploredAtNight: boolean;
    loshMet: boolean;
  }
): { current: number; target: number } {
  switch (achievementId) {
    case "ach_first_disc":
      return { current: Math.min(1, ctx.discoveredIds.length), target: 1 };
    case "ach_city_exp":
      return { current: Math.min(5, ctx.discoveredIds.length), target: 5 };
    case "ach_first_bus":
      return { current: Math.min(1, ctx.busTripsCompleted), target: 1 };
    case "ach_tea_stall":
      return { current: Math.min(1, ctx.completedOrdersCount), target: 1 };
    case "ach_mall_exp":
      return { current: ctx.discoveredIds.includes("disc_tnagar_mall") ? 1 : 0, target: 1 };
    case "ach_school_exp":
      return {
        current: (ctx.discoveredIds.includes("disc_school") ? 1 : 0) + (ctx.loshMet ? 1 : 0),
        target: 2,
      };
    case "ach_rain_exp":
      return { current: ctx.exploredInRain ? 1 : 0, target: 1 };
    case "ach_night_exp":
      return { current: ctx.exploredAtNight ? 1 : 0, target: 1 };
    case "ach_dist_exp":
      return { current: Math.min(6, ctx.visitedDistricts.length), target: 6 };
    default:
      return { current: 0, target: 1 };
  }
}
