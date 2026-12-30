import { describe, expect, it } from "vitest";
import {
  craftAdvancedItem,
  createInitialMoonBatch32State,
  harvestExtractor,
  maintainExtractor,
  refineRareMineral,
  executeBatch32LabExperiment,
  unlockTechNode,
} from "./phase14_156_160";

describe("Batch 32 (Phases 156–160): Extractors, Crafting, Minerals, Tech Tree & Experiments", () => {
  it("operates, harvests, and maintains extraction machinery", () => {
    let state = createInitialMoonBatch32State();
    state = harvestExtractor(state, "core-drill-mk1");
    expect(state.ilmeniteOre).toBe(8);
    expect(state.extractorWearPct["core-drill-mk1"]).toBe(30);

    state = maintainExtractor(state, "core-drill-mk1");
    expect(state.extractorWearPct["core-drill-mk1"]).toBe(0);
  });

  it("refines rare minerals, runs lab experiments, unlocks tech tree branches, and crafts items", () => {
    let state = createInitialMoonBatch32State();
    state = refineRareMineral(state, "monazite-to-cerium");
    expect(state.monaziteOre).toBe(2);
    expect(state.refinedCerium).toBe(4);

    state = executeBatch32LabExperiment(state, "sample-spectroscopy");
    expect(state.completedExperimentIds).toContain("sample-spectroscopy");
    expect(state.researchPoints).toBe(70);

    state = unlockTechNode(state, "closed-loop-o2");
    expect(state.unlockedTechIds).toContain("closed-loop-o2");

    state = craftAdvancedItem(state, "eva-thruster-pack");
    expect(state.craftedItemIds).toContain("eva-thruster-pack");
  });
});
