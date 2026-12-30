import { describe, expect, it } from "vitest";
import {
  analyzeResearchDataset,
  assignRobotRole,
  cleanSolarArray,
  createInitialMoonBatch34State,
  harvestGreenhouseCrop,
  harvestSolarPower,
  purifyLunarWater,
} from "./phase14_166_170";

describe("Batch 34 (Phases 166–170): Solar, Water, Greenhouses, Robots & Research Data", () => {
  it("cleans and harvests solar power, purifies water, and harvests greenhouse crops", () => {
    let state = createInitialMoonBatch34State();
    state = cleanSolarArray(state);
    expect(state.solarDustPct).toBe(0);
    state = harvestSolarPower(state, "polar-heliostat-1");
    expect(state.batteryKwh).toBe(155);

    state = purifyLunarWater(state, 10);
    expect(state.rawWaterLiters).toBe(30);
    expect(state.purifiedWaterLiters).toBe(35);

    state = harvestGreenhouseCrop(state, "starlight-rice");
    expect(state.purifiedWaterLiters).toBe(27);
    expect(state.harvestedFoodUnits).toBe(10);
  });

  it("assigns robotic worker roles and analyzes research datasets", () => {
    let state = createInitialMoonBatch34State();
    state = assignRobotRole(state, "haul-bot-alpha", "Maintenance");
    expect(state.robotRoles["haul-bot-alpha"]).toBe("Maintenance");

    state = analyzeResearchDataset(state, "regolith-isotopes");
    expect(state.analyzedDatasetIds).toContain("regolith-isotopes");
  });
});
