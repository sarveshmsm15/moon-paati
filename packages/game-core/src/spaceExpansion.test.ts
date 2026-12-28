import { describe, expect, it } from "vitest";
import {
  BASE_MODULES_10,
  COCKPIT_SYSTEMS_8,
  COOP_ROLES_4,
  DYNAMIC_CONDITIONS_10,
  EARTH_MASTERY_TRIALS_55,
  GAME_CHAPTERS_5,
  MYSTERY_CLUES_11,
  ORBITAL_MISSIONS_6,
  applyTrustDelta,
  selectDynamicScenario,
  validateCoopRoleAction,
} from "./spaceExpansion";

describe("spaceExpansion core", () => {
  it("defines all 5 chapters, 6 orbital missions, 8 cockpit systems, 10 modules, and 11 mystery clues", () => {
    expect(GAME_CHAPTERS_5).toHaveLength(5);
    expect(ORBITAL_MISSIONS_6).toHaveLength(6);
    expect(COCKPIT_SYSTEMS_8).toHaveLength(8);
    expect(DYNAMIC_CONDITIONS_10).toHaveLength(10);
    expect(BASE_MODULES_10).toHaveLength(10);
    expect(MYSTERY_CLUES_11).toHaveLength(11);
  });

  it("produces deterministic dynamic mission scenarios based on seed and history", () => {
    const a = selectDynamicScenario({ seed: 42, attempts: 2, failedCount: 1, activeFaultCount: 2, difficulty: "veteran" });
    const b = selectDynamicScenario({ seed: 42, attempts: 2, failedCount: 1, activeFaultCount: 2, difficulty: "veteran" });
    expect(a).toEqual(b);
    expect(a.conditions.length).toBeGreaterThanOrEqual(1);
    expect(a.bonusMultiplier).toBe(1.25);
  });

  it("clamps crew trust cleanly between 0 and 100", () => {
    expect(applyTrustDelta(95, 20)).toBe(100);
    expect(applyTrustDelta(5, -20)).toBe(0);
    expect(applyTrustDelta(50, 12)).toBe(62);
  });

  it("enforces authoritative co-op role permissions", () => {
    expect(COOP_ROLES_4).toHaveLength(4);
    expect(EARTH_MASTERY_TRIALS_55).toHaveLength(55);
    expect(validateCoopRoleAction("commander", "authorize_launch")).toBe(true);
    expect(validateCoopRoleAction("pilot", "authorize_launch")).toBe(false);
    expect(validateCoopRoleAction("engineer", "repair_fault")).toBe(true);
    expect(validateCoopRoleAction("comms", "decode_signal")).toBe(true);
  });
});
