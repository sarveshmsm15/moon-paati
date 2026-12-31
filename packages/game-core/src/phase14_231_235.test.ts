import { describe, expect, it } from "vitest";
import {
  advanceLegendaryCraftStage,
  completeMasteryResearch,
  createInitialMoonBatch47State,
  decodeArchiveRecord,
  launchPostExpedition,
  startNewGamePlusRun,
} from "./phase14_231_235";

describe("Batch 47 (Phases 231–235): Ancient Archive, Mastery Research, Flagship, Post-Ops & NG+", () => {
  it("decodes archive records, completes mastery research, and advances legendary craft stages", () => {
    let state = createInitialMoonBatch47State();
    state = decodeArchiveRecord(state, "solaris-migration-stele");
    state = completeMasteryResearch(state, "cryo-quantum-synthesis");
    state = advanceLegendaryCraftStage(state);

    expect(state.decodedArchiveIds).toContain("solaris-migration-stele");
    expect(state.completedMasteryIds).toContain("cryo-quantum-synthesis");
    expect(state.legendaryCraftStage).toBe(1);
  });

  it("launches post-campaign expeditions and activates New Game Plus with original save protection", () => {
    let state = createInitialMoonBatch47State();
    state = launchPostExpedition(state, "deep-lava-traverse");
    state = startNewGamePlusRun(state, "Veteran");

    expect(state.completedPostExpeditionIds).toContain("deep-lava-traverse");
    expect(state.ngPlusActive).toBe(true);
    expect(state.ngPlusDifficulty).toBe("Veteran");
    expect(state.originalSaveProtected).toBe(true);
  });
});
