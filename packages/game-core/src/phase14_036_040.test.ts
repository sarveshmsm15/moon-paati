import { describe, expect, it } from "vitest";
import {
  LUNAR_ROVER_SPECS,
  MOON_MINING_SITES,
  RARE_LUNAR_CRYSTALS,
  WATER_ICE_DEPOSITS,
  collectRareCrystal,
  createInitialMoonBatch8State,
  extractWaterIce,
  recoverMeteorImpact,
  runMiningOperation,
} from "./phase14_036_040";

describe("Phases 036–040 — Rover, Mining, Rare Crystals, Water Ice & Meteors", () => {
  it("mines ore, collects crystals, extracts water ice & recovers meteor impact", () => {
    expect(LUNAR_ROVER_SPECS.length).toBe(3);
    const s0 = createInitialMoonBatch8State();
    const m = runMiningOperation(s0, MOON_MINING_SITES[0].id);
    expect(m.ok).toBe(true);
    expect(m.next.totalOreUnits).toBe(12);

    const c = collectRareCrystal(m.next, RARE_LUNAR_CRYSTALS[0].id);
    expect(c.ok).toBe(true);
    expect(c.next.collectedCrystalIds).toContain("cry_selenite");

    const w = extractWaterIce(c.next, WATER_ICE_DEPOSITS[0].id);
    expect(w.ok).toBe(true);
    expect(w.next.totalWaterLiters).toBe(45);

    const met = recoverMeteorImpact(w.next);
    expect(met.meteorImpactsRecovered).toBe(1);
    expect(met.totalOreUnits).toBe(17);
  });
});
