import { describe, expect, it } from "vitest";
import {
  COMPANION_ASSIST_PROFILES,
  ENV_VOICE_REACTIONS,
  FACIAL_EXPRESSION_PRESETS,
  FRIENDSHIP_MISSIONS,
  RECOGNITION_GREETINGS,
  completeFriendshipMission,
  createInitialMoonBatch24State,
} from "./phase14_116_120";

describe("Phase 14 Batch 24 (Phases 116–120): Recognition, Companions, Friendship, Expressions & Env Voice", () => {
  it("defines recognition greetings, companions, friendship missions, expressions, and env reactions", () => {
    expect(Object.keys(RECOGNITION_GREETINGS).length).toBe(3);
    expect(COMPANION_ASSIST_PROFILES.length).toBe(3);
    expect(FRIENDSHIP_MISSIONS.length).toBe(3);
    expect(FACIAL_EXPRESSION_PRESETS.length).toBe(5);
    expect(ENV_VOICE_REACTIONS.length).toBe(3);
  });

  it("completes friendship missions and preserves City School canon for LOSH", () => {
    const loshMission = FRIENDSHIP_MISSIONS.find((m) => m.id === "fr_losh");
    expect(loshMission?.storyNote).toContain("City School");

    const state = createInitialMoonBatch24State();
    const res = completeFriendshipMission(state, "fr_losh");
    expect(res.ok).toBe(true);
    expect(res.next.completedFriendshipIds).toContain("fr_losh");
  });
});
