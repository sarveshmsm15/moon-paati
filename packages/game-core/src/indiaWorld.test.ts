import { describe, expect, it } from "vitest";
import {
  CHENNAI_DISTRICTS_12,
  INDIA_FESTIVALS,
  INDIA_REGIONS_36,
  REX_LOSH_COMMANDS,
} from "./indiaWorld";

describe("India Open-World Registry (Phase 12)", () => {
  it("contains all 28 Indian States and 8 Union Territories (36 total)", () => {
    expect(INDIA_REGIONS_36).toHaveLength(36);
    const states = INDIA_REGIONS_36.filter((r) => r.kind === "state");
    const uts = INDIA_REGIONS_36.filter((r) => r.kind === "ut");
    expect(states).toHaveLength(28);
    expect(uts).toHaveLength(8);
    const tn = INDIA_REGIONS_36.find((r) => r.id === "tn");
    expect(tn?.playableFlagship).toBe(true);
    expect(tn?.majorCities).toContain("Chennai");
  });

  it("defines 12 Chennai flagship districts, festivals, and progressive Rex-LOSH commands", () => {
    expect(CHENNAI_DISTRICTS_12).toHaveLength(12);
    expect(INDIA_FESTIVALS.length).toBeGreaterThanOrEqual(5);
    expect(REX_LOSH_COMMANDS.length).toBeGreaterThanOrEqual(6);
    expect(REX_LOSH_COMMANDS[0].minStep).toBe(2);
  });
});
