import { describe, expect, it } from "vitest";
import {
  GARAGE_UPGRADES,
  RACING_COMPETITIONS,
  SPACE_RESCUE_MISSIONS,
  VEHICLE_PAINT_PRESETS,
  completeRacingEvent,
  completeSpaceRescueOp,
  createInitialMoonBatch30State,
  installGarageUpgrade,
} from "./phase14_146_150";

describe("Phase 14 Batch 30 (Phases 146–150): Customisation, Garages, Racing & Space Rescue", () => {
  it("defines paint presets, garage upgrades, racing events, and space rescue ops", () => {
    expect(VEHICLE_PAINT_PRESETS.length).toBe(4);
    expect(GARAGE_UPGRADES.length).toBe(3);
    expect(RACING_COMPETITIONS.length).toBe(2);
    expect(SPACE_RESCUE_MISSIONS.length).toBe(2);
  });

  it("installs upgrades, completes races, and rescues passengers", () => {
    let state = createInitialMoonBatch30State();
    state = installGarageUpgrade(state, "upg_susp");
    expect(state.installedUpgradeIds).toContain("upg_susp");

    state = completeRacingEvent(state, "race_marina");
    expect(state.completedRaceIds).toContain("race_marina");

    state = completeSpaceRescueOp(state, "sr_alpha");
    expect(state.rescuedPassengersTotal).toBe(4);
  });
});
