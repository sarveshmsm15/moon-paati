import { describe, expect, it } from "vitest";
import {
  activateQuarterlyExpansion,
  claimRotatingChallenge,
  createInitialMoonBatch48State,
  togglePermadeathOptIn,
  toggleSurvivalExpeditionMode,
  unlockMonthlyChapter,
} from "./phase14_236_240";

describe("Batch 48 (Phases 236–240): Survival Mode, Opt-In Permadeath, Rotating, Monthly & Quarterly", () => {
  it("toggles survival expedition mode and separate opt-in permadeath while protecting standard campaign", () => {
    let state = createInitialMoonBatch48State();
    state = toggleSurvivalExpeditionMode(state);
    state = togglePermadeathOptIn(state);

    expect(state.survivalModeActive).toBe(true);
    expect(state.permadeathOptIn).toBe(true);
    expect(state.standardCampaignProtected).toBe(true);
  });

  it("claims rotating challenges, unlocks monthly chapters, and activates quarterly expansions", () => {
    let state = createInitialMoonBatch48State();
    state = claimRotatingChallenge(state, "rot-crater-drive");
    state = unlockMonthlyChapter(state, "m-ch-2");
    state = activateQuarterlyExpansion(state, "q2-far-side-horizon");

    expect(state.claimedRotatingIds).toContain("rot-crater-drive");
    expect(state.unlockedMonthlyIds).toContain("m-ch-2");
    expect(state.activeQuarterlyIds).toContain("q2-far-side-horizon");
  });
});
