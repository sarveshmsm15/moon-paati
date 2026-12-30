import { describe, expect, it } from "vitest";
import {
  buildCoopBaseStage,
  completeTeamRescue,
  contributeResearchProject,
  createInitialMoonBatch38State,
  recordSpeedrunAttempt,
} from "./phase14_186_190";

describe("Batch 38 (Phases 186–190): Shared Research, Coop Build, Team Rescue, Leaderboards & Speedruns", () => {
  it("tracks shared research, cooperative base stages, and solo-compatible team rescues", () => {
    let state = createInitialMoonBatch38State();
    state = contributeResearchProject(state, "polar-neutrino-array", 10);
    expect(state.researchProgress["polar-neutrino-array"]).toBe(25);

    state = buildCoopBaseStage(state, "cislunar-docking-mast");
    expect(state.coopBuildStages["cislunar-docking-mast"]).toBe(1);

    state = completeTeamRescue(state, "crater-rover-extraction");
    expect(state.completedTeamRescueIds).toContain("crater-rover-extraction");
  });

  it("records transparent fair-play speedrun times and leaderboard entries", () => {
    let state = createInitialMoonBatch38State();
    state = recordSpeedrunAttempt(state, "shackleton-beacon-dash", 71.2);
    expect(state.speedrunBestTimes["shackleton-beacon-dash"]).toBe(71.2);
    expect(state.leaderboardRecords[0].verifiedFair).toBe(true);
    expect(state.leaderboardRecords[0].scoreLabel).toBe("71.2s");
  });
});
