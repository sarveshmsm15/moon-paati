import { describe, expect, it } from "vitest";
import {
  DEFENCE_OPERATION_STAGES,
  ENVIRONMENTAL_HAZARDS,
  ZERO_G_COMBAT_ZONES,
  advanceDefenceStage,
  createInitialMoonBatch14State,
  engageZeroGEncounter,
  setTacticalStance,
  strikeLegendaryBoss,
  triggerEnvironmentalHazard,
} from "./phase14_066_070";

describe("Phase 14 Batch 14 (Phases 066–070): Tactical, Environmental, Zero-G, Defence Ops & Legendary Boss", () => {
  it("defines hazards, zero-G zones, and 3 defence operation stages", () => {
    expect(ENVIRONMENTAL_HAZARDS.length).toBe(2);
    expect(ZERO_G_COMBAT_ZONES.length).toBe(2);
    expect(DEFENCE_OPERATION_STAGES.length).toBe(3);
  });

  it("executes stances, hazards, zero-G encounters, defence stages, and legendary boss", () => {
    let state = createInitialMoonBatch14State();

    state = setTacticalStance(state, "Precision Aim");
    expect(state.activeStance).toBe("Precision Aim");

    state = triggerEnvironmentalHazard(state, "haz_cryobarrel").next;
    expect(state.triggeredHazardIds).toContain("haz_cryobarrel");

    state = engageZeroGEncounter(state, "zg_debris").next;
    expect(state.clearedZeroGIds).toContain("zg_debris");

    state = advanceDefenceStage(state).next;
    expect(state.defenceStage).toBe(2);
    state = advanceDefenceStage(state).next;
    expect(state.defenceStage).toBe(3);
    state = advanceDefenceStage(state).next;
    expect(state.defenceCompleted).toBe(true);

    state = strikeLegendaryBoss(state, 50).next;
    expect(state.legendaryBossHpPct).toBe(50);
    state = strikeLegendaryBoss(state, 50).next;
    expect(state.legendaryBossDefeated).toBe(true);
  });
});
