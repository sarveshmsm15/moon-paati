import { describe, expect, it } from "vitest";
import {
  INITIAL_CHENNAI_JOURNAL,
  MISSION_TARGET_COORDS,
  computeCompassBearing,
  formatDistanceLabel,
  getAchievementProgress,
  getActiveStoryMission,
  processMissionEvent,
} from "./index";

describe("Phase 13J — Event-Driven Mission Progression", () => {
  it("completes missions strictly on valid gameplay events, respecting dependencies & idempotency", () => {
    const baseCtx = {
      journal: {
        ...INITIAL_CHENNAI_JOURNAL,
        discoveredIds: [],
        visitedDistricts: ["adyar"],
        completedMissionIds: [],
        talkedDialogueIds: [],
        unlockedAchievementIds: [],
      },
      completedOrdersCount: 0,
      busTripsCompleted: 0,
      loshMet: false,
    };

    // Wrong discovery does not complete m1_adyar_walk
    const wrong = processMissionEvent({ type: "PLAYER_DISCOVERED_LOCATION", targetId: "disc_marina" }, baseCtx);
    expect(wrong.newlyCompletedMissionIds).toEqual([]);

    // Trying to complete m1_school_losh BEFORE m1_adyar_walk must be blocked by dependency
    const tooEarly = processMissionEvent({ type: "PLAYER_MET_LOSH_SCHOOL" }, baseCtx);
    expect(tooEarly.newlyCompletedMissionIds).toEqual([]);

    // Valid Adyar discovery completes m1_adyar_walk
    const s1 = processMissionEvent(
      { type: "PLAYER_DISCOVERED_LOCATION", targetId: "disc_home" },
      { ...baseCtx, journal: { ...baseCtx.journal, discoveredIds: ["disc_home"] } }
    );
    expect(s1.newlyCompletedMissionIds).toEqual(["m1_adyar_walk"]);
    expect(s1.newlyUnlockedAchievementIds).toContain("ach_first_disc");

    // Duplicate event must NOT re-complete or re-award XP
    const dup = processMissionEvent(
      { type: "PLAYER_DISCOVERED_LOCATION", targetId: "disc_home" },
      { ...baseCtx, journal: s1.nextJournal }
    );
    expect(dup.newlyCompletedMissionIds).toEqual([]);
    expect(dup.nextJournal.totalDiscoveryXp).toBe(s1.nextJournal.totalDiscoveryXp);

    // Now LOSH meeting at City School unlocks & completes m1_school_losh
    const s2 = processMissionEvent(
      { type: "PLAYER_MET_LOSH_SCHOOL" },
      { ...baseCtx, journal: s1.nextJournal, loshMet: true }
    );
    expect(s2.newlyCompletedMissionIds).toEqual(["m1_school_losh"]);

    // Active story mission automatically advances to Chapter 2!
    const nextMission = getActiveStoryMission(s2.nextJournal.completedMissionIds);
    expect(nextMission?.chapter).toBe(2);
    expect(MISSION_TARGET_COORDS[nextMission!.id]).toBeDefined();
  });

  it("unlocks bus & chai missions only on actual completion events", () => {
    const j = {
      ...INITIAL_CHENNAI_JOURNAL,
      completedMissionIds: ["m1_adyar_walk", "m1_school_losh"],
    };
    const chai = processMissionEvent(
      { type: "PLAYER_COLLECTED_FOOD_ORDER", targetId: "v_adyar_chai" },
      { journal: j, completedOrdersCount: 1, busTripsCompleted: 0, loshMet: true }
    );
    expect(chai.newlyCompletedMissionIds).toEqual(["m1_chai_stop"]);
    expect(chai.newlyUnlockedAchievementIds).toContain("ach_tea_stall");

    const bus = processMissionEvent(
      { type: "PLAYER_COMPLETED_BUS_JOURNEY" },
      { journal: chai.nextJournal, completedOrdersCount: 1, busTripsCompleted: 1, loshMet: true }
    );
    expect(bus.newlyCompletedMissionIds).toEqual(["m2_bus_ride"]);
    expect(bus.newlyUnlockedAchievementIds).toContain("ach_first_bus");
  });
});

describe("Phase 13J — Compass, Distance & Achievement Progress", () => {
  it("computes accurate cardinal bearings and distance labels", () => {
    const north = computeCompassBearing(0, 0, 0, -100);
    expect(north.cardinal).toBe("N");
    expect(Math.round(north.distanceM)).toBe(100);
    expect(formatDistanceLabel(north.distanceM)).toBe("100 m");

    const east = computeCompassBearing(0, 0, 1500, 0);
    expect(east.cardinal).toBe("E");
    expect(formatDistanceLabel(east.distanceM)).toBe("1.5 km");
  });

  it("computes real progress counters from saved state", () => {
    const prog = getAchievementProgress("ach_city_exp", {
      discoveredIds: ["disc_home", "disc_chai", "disc_school"],
      visitedDistricts: ["adyar", "school"],
      completedOrdersCount: 0,
      busTripsCompleted: 0,
      exploredInRain: false,
      exploredAtNight: false,
      loshMet: true,
    });
    expect(prog).toEqual({ current: 3, target: 5 });
  });
});
