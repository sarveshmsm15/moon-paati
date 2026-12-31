import { describe, expect, it } from "vitest";
import {
  advanceMasteryRank,
  ALIEN_TECH_SETS,
  ASTRONAUT_36_RANKS,
  collectLegendaryItem,
  collectRegionalDiscovery,
  completeJourneyMonth,
  createInitialMoonBatch46State,
  JOURNEY_36_MONTHS,
  REGIONAL_36_DISCOVERIES,
  unlockAlienTechItem,
} from "./phase14_226_230";

describe("Batch 46 (Phases 226–230): 36-Month Journey, 36 Ranks, 36 Regions, Legendary & Alien Tech", () => {
  it("provides 36 journey months, 36 ranks, and 36 Indian State/UT regional discoveries", () => {
    expect(JOURNEY_36_MONTHS.length).toBe(36);
    expect(ASTRONAUT_36_RANKS.length).toBe(36);
    expect(REGIONAL_36_DISCOVERIES.length).toBe(36);
    expect(ALIEN_TECH_SETS.length).toBe(3);
  });

  it("progresses journey months, mastery rank, regional/legendary/alien collections", () => {
    let state = createInitialMoonBatch46State();
    state = completeJourneyMonth(state, 2);
    state = advanceMasteryRank(state);
    state = collectRegionalDiscovery(state, "reg-disc-2");
    state = collectLegendaryItem(state, "shackleton-eternal-peak");
    state = unlockAlienTechItem(state, "harmonic-resonator");

    expect(state.completedJourneyMonths).toContain(2);
    expect(state.unlockedMasteryRank).toBe(2);
    expect(state.discoveredRegionalIds).toContain("reg-disc-2");
    expect(state.collectedLegendaryIds).toContain("shackleton-eternal-peak");
    expect(state.unlockedAlienTechIds).toContain("harmonic-resonator");
  });
});
