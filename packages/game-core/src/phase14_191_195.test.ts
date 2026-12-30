import { describe, expect, it } from "vitest";
import {
  completeWeeklyChallenge,
  createInitialMoonBatch39State,
  recordExpeditionStat,
  replaySeasonalEvent,
  unlockAchievementBadge,
  updatePlayerProfileCard,
} from "./phase14_191_195";

describe("Batch 39 (Phases 191–195): Weekly, Seasonal, Profile, Badges & Expedition Stats", () => {
  it("completes no-FOMO weekly challenges and replays archived seasonal events", () => {
    let state = createInitialMoonBatch39State();
    state = completeWeeklyChallenge(state, "polar-crater-tour");
    state = replaySeasonalEvent(state, "monsoon-earth-horizon");
    expect(state.completedWeeklyIds).toContain("polar-crater-tour");
    expect(state.replayedSeasonalIds).toContain("monsoon-earth-horizon");
  });

  it("updates player profile, unlocks badges, and records expedition statistics", () => {
    let state = createInitialMoonBatch39State();
    state = updatePlayerProfileCard(state, "Rex-01", "Polar Pathfinder", "#38BDF8");
    state = unlockAchievementBadge(state, "scientist-badge");
    state = recordExpeditionStat(state, "distanceKm", 4.5);

    expect(state.profileCallsign).toBe("Rex-01");
    expect(state.profileEmblemHex).toBe("#38BDF8");
    expect(state.unlockedBadgeIds).toContain("scientist-badge");
    expect(state.stats.distanceKm).toBe(22.9);
  });
});
