import { describe, expect, it } from "vitest";
import {
  ASTRONAUT_TRAINING_MODULES,
  CHARACTER_CAMPAIGNS,
  GAUTHAM_OPS_TASKS,
  MITU_RESEARCH_PROJECTS,
  STORY_DECISIONS,
  completeCharacterCampaign,
  completeGauthamOpsTask,
  completeMituProject,
  completeTrainingModule,
  createInitialMoonBatch16State,
  makeStoryDecision,
} from "./phase14_076_080";

describe("Phase 14 Batch 16 (Phases 076–080): Story Decisions, Campaigns, Training, Mitu & Gautham", () => {
  it("defines decisions, 4 character campaigns (Rex, Dr. Mitu, Gautham, LOSH), training, Mitu & Gautham ops", () => {
    expect(STORY_DECISIONS.length).toBe(2);
    expect(CHARACTER_CAMPAIGNS.map((c) => c.character)).toEqual(["Rex", "Dr. Mitu", "Gautham", "LOSH"]);
    expect(ASTRONAUT_TRAINING_MODULES.length).toBe(3);
    expect(MITU_RESEARCH_PROJECTS.length).toBe(2);
    expect(GAUTHAM_OPS_TASKS.length).toBe(2);
  });

  it("records decisions and completes campaigns, training, Mitu projects, and Gautham ops", () => {
    let state = createInitialMoonBatch16State();
    state = makeStoryDecision(state, "dec_cryosample", "A").next;
    expect(state.decisionChoices.dec_cryosample).toBe("A");

    state = completeCharacterCampaign(state, "camp_losh").next;
    expect(state.completedCampaignIds).toContain("camp_losh");

    state = completeTrainingModule(state, "trn_eva").next;
    expect(state.completedTrainingIds).toContain("trn_eva");

    state = completeMituProject(state, "mitu_isotope").next;
    expect(state.completedMituProjectIds).toContain("mitu_isotope");

    state = completeGauthamOpsTask(state, "gau_manifest").next;
    expect(state.completedGauthamOpsIds).toContain("gau_manifest");
    expect(state.storyXp).toBe(750);
  });
});
