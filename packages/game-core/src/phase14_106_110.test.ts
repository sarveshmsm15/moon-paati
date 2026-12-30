import { describe, expect, it } from "vitest";
import {
  LOCALIZED_DIALOGUE_BANK,
  computeLipSyncWeight,
  createInitialMoonBatch22State,
  getLocalizedText,
  triggerContextualReaction,
} from "./phase14_106_110";

describe("Phase 14 Batch 22 (Phases 106–110): Localisation, Subtitles, Lip Sync, Reactions & Breathing", () => {
  it("supports English, Tamil, and Hindi localisation with fallback", () => {
    expect(LOCALIZED_DIALOGUE_BANK.length).toBe(2);
    expect(getLocalizedText("loc_greeting", "en")).toContain("Lunar Polar Base");
    expect(getLocalizedText("loc_greeting", "ta").length).toBeGreaterThan(10);
    expect(getLocalizedText("loc_greeting", "hi").length).toBeGreaterThan(10);
  });

  it("computes lip sync weights and enforces anti-repetition on contextual reactions", () => {
    expect(computeLipSyncWeight(0.5, false)).toBe(0);
    expect(computeLipSyncWeight(0.5, true)).toBeGreaterThanOrEqual(0);

    let state = createInitialMoonBatch22State();
    const first = triggerContextualReaction(state, "Discovery");
    expect(first.ok).toBe(true);
    state = first.next;

    const repeat = triggerContextualReaction(state, "Discovery");
    expect(repeat.ok).toBe(false);
    expect(state.reactionCount).toBe(1);
  });
});
