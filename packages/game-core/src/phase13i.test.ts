import { describe, expect, it } from "vitest";
import {
  CHENNAI_ACHIEVEMENTS,
  CHENNAI_CAMPAIGN_MISSIONS,
  CHENNAI_DISCOVERIES,
  CHENNAI_NPC_DIALOGUES,
  CHENNAI_STORY_CHAPTERS,
  checkProximityDiscoveries,
  evaluateUnlockedAchievements,
  getMissionStatus,
  isMultiplayerEnabled,
  migratePersistedJournal,
} from "./index";

describe("Phase 13I — Multiplayer Coming Soon Gate", () => {
  it("disables multiplayer by default unless explicitly enabled", () => {
    expect(isMultiplayerEnabled(undefined)).toBe(false);
    expect(isMultiplayerEnabled("")).toBe(false);
    expect(isMultiplayerEnabled("false")).toBe(false);
    expect(isMultiplayerEnabled("true")).toBe(true);
  });
});

describe("Phase 13I — Chennai 3-Chapter Story & Mission Chains", () => {
  it("enforces mission dependencies and keeps optional missions non-blocking", () => {
    expect(CHENNAI_STORY_CHAPTERS.length).toBe(3);
    const m1 = CHENNAI_CAMPAIGN_MISSIONS.find((m) => m.id === "m1_adyar_walk")!;
    const mSchool = CHENNAI_CAMPAIGN_MISSIONS.find((m) => m.id === "m1_school_losh")!;
    const mBus = CHENNAI_CAMPAIGN_MISSIONS.find((m) => m.id === "m2_bus_ride")!;
    const mRain = CHENNAI_CAMPAIGN_MISSIONS.find((m) => m.id === "m2_rain_walk")!;

    expect(getMissionStatus(m1, [])).toBe("available");
    expect(getMissionStatus(mSchool, [])).toBe("locked");
    expect(getMissionStatus(mSchool, ["m1_adyar_walk"])).toBe("available");
    expect(getMissionStatus(mBus, ["m1_adyar_walk"])).toBe("locked");
    expect(getMissionStatus(mBus, ["m1_adyar_walk", "m1_school_losh"])).toBe("available");
    expect(getMissionStatus(mRain, [])).toBe("available");
    expect(mRain.optional).toBe(true);
  });
});

describe("Phase 13I — Discoveries, NPCs, Achievements & Persistence", () => {
  it("awards discoveries idempotently and unlocks achievements only on real conditions", () => {
    const first = checkProximityDiscoveries(26, 110, []);
    expect(first?.id).toBe("disc_home");
    // Already discovered -> must not award again
    expect(checkProximityDiscoveries(26, 110, ["disc_home"])).toBeNull();

    const emptyUnlocked = evaluateUnlockedAchievements({
      discoveredIds: [],
      visitedDistricts: ["adyar"],
      completedOrdersCount: 0,
      busTripsCompleted: 0,
      exploredInRain: false,
      exploredAtNight: false,
      loshMet: false,
    });
    expect(emptyUnlocked.length).toBe(0);

    const richUnlocked = evaluateUnlockedAchievements({
      discoveredIds: ["disc_home", "disc_chai", "disc_school", "disc_tnagar_mall", "disc_central"],
      visitedDistricts: ["adyar", "school", "mylapore", "tnagar", "central", "marina"],
      completedOrdersCount: 1,
      busTripsCompleted: 1,
      exploredInRain: true,
      exploredAtNight: true,
      loshMet: true,
    });
    expect(richUnlocked.length).toBe(CHENNAI_ACHIEVEMENTS.length);
  });

  it("gates LOSH follow-up dialogues behind her City School first meeting", () => {
    const loshFollowUps = CHENNAI_NPC_DIALOGUES.filter((d) => d.npcName === "LOSH");
    expect(loshFollowUps.length).toBeGreaterThanOrEqual(2);
    expect(loshFollowUps.every((d) => d.requiresLoshMet === true)).toBe(true);
  });

  it("safely migrates journal saves without losing valid entries", () => {
    const m = migratePersistedJournal({
      discoveredIds: ["disc_home", "disc_home", 42],
      visitedDistricts: ["adyar", "school"],
      totalDiscoveryXp: 55.9,
      exploredInRain: true,
    });
    expect(m.discoveredIds).toEqual(["disc_home"]);
    expect(m.visitedDistricts).toEqual(["adyar", "school"]);
    expect(m.totalDiscoveryXp).toBe(55);
    expect(m.exploredInRain).toBe(true);
    expect(CHENNAI_DISCOVERIES.length).toBe(10);
  });
});
