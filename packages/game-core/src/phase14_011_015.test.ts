import { describe, expect, it } from "vitest";
import {
  HOSPITAL_RESCUE_MISSIONS,
  MALL_SMART_ITEMS,
  MONSOON_WEATHER_MISSIONS,
  RESEARCH_LAB_EXPERIMENTS,
  UNDERGROUND_VAULT_PUZZLES,
  completeHospitalMission,
  completeLabExperiment,
  completeWeatherMission,
  createInitialCityScienceState,
  purchaseMallItem,
  solveUndergroundPuzzle,
} from "./phase14_011_015";

describe("Phases 011–015 — Hospital, Research Labs, Underground Vault, Mall & Weather Missions", () => {
  it("Phase 011 & 012: completes hospital rescue & research lab experiment with tech unlock", () => {
    const s0 = createInitialCityScienceState();
    const h = completeHospitalMission(s0, HOSPITAL_RESCUE_MISSIONS[0].id);
    expect(h.ok).toBe(true);
    expect(h.next.totalScienceXp).toBe(60);

    const l = completeLabExperiment(h.next, RESEARCH_LAB_EXPERIMENTS[0].id);
    expect(l.ok).toBe(true);
    expect(l.next.unlockedTechs).toContain("Heatshield Coating v2");
  });

  it("Phase 013: validates underground vault security code before unlocking", () => {
    const s0 = createInitialCityScienceState();
    const bad = solveUndergroundPuzzle(s0, UNDERGROUND_VAULT_PUZZLES[0].id, "000");
    expect(bad.ok).toBe(false);
    const good = solveUndergroundPuzzle(s0, UNDERGROUND_VAULT_PUZZLES[0].id, "507");
    expect(good.ok).toBe(true);
    expect(good.next.solvedVaultIds).toContain("ug_b3_gate");
  });

  it("Phase 014 & 015: purchases mall item and gates weather mission by active weather", () => {
    const s0 = createInitialCityScienceState();
    const m = purchaseMallItem(s0, MALL_SMART_ITEMS[0].id);
    expect(m.ok).toBe(true);
    expect(m.next.purchasedMallItemIds).toContain(MALL_SMART_ITEMS[0].id);

    const stormId = MONSOON_WEATHER_MISSIONS[0].id;
    expect(completeWeatherMission(m.next, stormId, "clear").ok).toBe(false);
    const rainOk = completeWeatherMission(m.next, stormId, "heavy_rain");
    expect(rainOk.ok).toBe(true);
  });
});
