import { describe, expect, it } from "vitest";
import {
  ABANDONED_LUNAR_STATIONS,
  BURIED_ALIEN_STRUCTURES,
  DEEP_LUNAR_CAVES,
  GIANT_LUNAR_CRATERS,
  LUNAR_BIOMES_5,
  alignAlienStructure,
  createInitialMoonBatch6State,
  exploreLunarCave,
  recoverStationLog,
  surveyGiantCrater,
} from "./phase14_026_030";

describe("Phases 026–030 — Lunar Biomes, Caves, Craters, Abandoned Stations & Alien Structures", () => {
  it("explores caves, surveys craters, recovers logs, and aligns buried alien monolith", () => {
    expect(LUNAR_BIOMES_5.length).toBe(5);
    const s0 = createInitialMoonBatch6State();
    const s1 = exploreLunarCave(s0, DEEP_LUNAR_CAVES[0].id);
    expect(s1.ok).toBe(true);

    const s2 = surveyGiantCrater(s1.next, GIANT_LUNAR_CRATERS[0].id);
    expect(s2.ok).toBe(true);

    const s3 = recoverStationLog(s2.next, ABANDONED_LUNAR_STATIONS[0].id);
    expect(s3.ok).toBe(true);

    const bad = alignAlienStructure(s3.next, BURIED_ALIEN_STRUCTURES[0].id, "WRONG");
    expect(bad.ok).toBe(false);
    const good = alignAlienStructure(s3.next, BURIED_ALIEN_STRUCTURES[0].id, "MOON-7");
    expect(good.ok).toBe(true);
    expect(good.next.explorationXp).toBe(80 + 95 + 110 + 160);
  });
});
