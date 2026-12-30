import { describe, expect, it } from "vitest";
import {
  ANCIENT_INVESTIGATION_ARCS,
  LOST_ASTRONAUT_LOGS,
  MULTI_REGION_CAMPAIGNS,
  SECRET_RESEARCH_FILES,
  TIMED_OPTIONAL_CHALLENGES,
  completeMultiRegionCampaign,
  completeTimedChallenge,
  createInitialMoonBatch18State,
  decryptSecretFile,
  recoverLostAstronaut,
  synthesizeAlienArc,
} from "./phase14_086_090";

describe("Phase 14 Batch 18 (Phases 086–090): Secret Research, Lost Crew, Ancient Arc, Timed & Multi-Region", () => {
  it("defines secret files, lost astronauts, ancient arcs, timed challenges, and multi-region campaigns", () => {
    expect(SECRET_RESEARCH_FILES.length).toBe(2);
    expect(LOST_ASTRONAUT_LOGS.length).toBe(2);
    expect(ANCIENT_INVESTIGATION_ARCS.length).toBe(2);
    expect(TIMED_OPTIONAL_CHALLENGES.length).toBe(2);
    expect(MULTI_REGION_CAMPAIGNS.length).toBe(2);
  });

  it("progresses secret files, astronaut recovery, alien arc, timed bonus, and multi-region campaign", () => {
    let state = createInitialMoonBatch18State();
    state = decryptSecretFile(state, "sec_obsidian").next;
    state = recoverLostAstronaut(state, "lost_dev").next;
    state = synthesizeAlienArc(state, "arc_monolith").next;
    state = completeTimedChallenge(state, "tim_flare").next;
    state = completeMultiRegionCampaign(state, "mr_south").next;

    expect(state.decryptedFileIds).toContain("sec_obsidian");
    expect(state.recoveredAstronautIds).toContain("lost_dev");
    expect(state.synthesizedArcIds).toContain("arc_monolith");
    expect(state.completedTimedIds).toContain("tim_flare");
    expect(state.completedMultiRegionIds).toContain("mr_south");
    expect(state.campaignProgressXp).toBe(890);
  });
});
