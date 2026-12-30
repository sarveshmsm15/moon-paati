import { describe, expect, it } from "vitest";
import {
  claimGlobalMilestone,
  completeScienceEvent,
  contributeToChallenge,
  createInitialMoonBatch36State,
  engageScaledBoss,
  launchSoloSimulatedExpedition,
  scaleBossShield,
  SHARED_BOSS_TEMPLATES,
} from "./phase14_176_180";

describe("Batch 36 (Phases 176–180): Offline-Ready Coop Arch, Scaled Boss, Challenges & Science Events", () => {
  it("keeps live multiplayer disabled and launches solo-ready expedition blueprints", () => {
    let state = createInitialMoonBatch36State();
    expect(state.multiplayerEnabled).toBe(false);
    state = launchSoloSimulatedExpedition(state, "shackleton-relay-sync");
    expect(state.launchedExpeditionIds).toContain("shackleton-relay-sync");
  });

  it("scales boss shields cleanly and tracks challenges, milestones, and science events", () => {
    expect(scaleBossShield(SHARED_BOSS_TEMPLATES[0], 1)).toBe(100);
    expect(scaleBossShield(SHARED_BOSS_TEMPLATES[0], 3)).toBe(230);

    let state = createInitialMoonBatch36State();
    state = engageScaledBoss(state, "cryo-leviathan-alpha");
    state = contributeToChallenge(state, "lunar-ridge-survey", 15);
    state = claimGlobalMilestone(state, "first-polar-ice-core");
    state = completeScienceEvent(state, "eclipse-corona-scan");

    expect(state.engagedBossIds).toContain("cryo-leviathan-alpha");
    expect(state.challengeProgress["lunar-ridge-survey"]).toBe(35);
    expect(state.claimedMilestoneIds).toContain("first-polar-ice-core");
    expect(state.completedScienceEventIds).toContain("eclipse-corona-scan");
  });
});
