import { describe, expect, it } from "vitest";
import {
  EXPEDITION_CAMPAIGN_STAGES,
  LEGENDARY_OPTIONAL_MISSIONS,
  MISSION_DIFFICULTY_PROFILES,
  advanceExpeditionCampaign,
  boostCharacterTrust,
  completeLegendaryMission,
  createInitialMoonBatch19State,
  resolveMissionOutcome,
  setMissionDifficulty,
} from "./phase14_091_095";

describe("Phase 14 Batch 19 (Phases 091–095): Expeditions, Difficulty, Legendary, Outcomes & Trust", () => {
  it("defines 6 expedition stages, 3 difficulty tiers, and legendary missions", () => {
    expect(EXPEDITION_CAMPAIGN_STAGES.length).toBe(6);
    expect(MISSION_DIFFICULTY_PROFILES.length).toBe(3);
    expect(LEGENDARY_OPTIONAL_MISSIONS.length).toBe(2);
  });

  it("advances expedition stages, sets difficulty, completes legendary mission, resolves outcome, and boosts trust", () => {
    let state = createInitialMoonBatch19State();
    for (let i = 0; i < 6; i++) {
      state = advanceExpeditionCampaign(state).next;
    }
    expect(state.expeditionComplete).toBe(true);

    state = setMissionDifficulty(state, "Tactical Veteran");
    expect(state.difficulty).toBe("Tactical Veteran");

    state = completeLegendaryMission(state, "leg_apollox").next;
    expect(state.completedLegendaryIds).toContain("leg_apollox");

    state = resolveMissionOutcome(state, "Diplomatic Peace");
    expect(state.selectedOutcome).toBe("Diplomatic Peace");

    state = boostCharacterTrust(state, "losh", 15);
    expect(state.trustScores.losh).toBe(70);
  });
});
