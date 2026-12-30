import { describe, expect, it } from "vitest";
import {
  CINEMATIC_SCENES,
  MISSION_LOADOUT_OPTIONS,
  POST_CAMPAIGN_CHAPTERS,
  REPLAYABLE_MISSION_ARCHIVE,
  SECRET_ENDINGS,
  advancePostCampaign,
  createInitialMoonBatch20State,
  playCinematicScene,
  replayArchivedMission,
  selectLoadoutItem,
  unlockSecretEnding,
} from "./phase14_096_100";

describe("Phase 14 Batch 20 (Phases 096–100): Cinematics, Prep, Replay Archive, Secret Endings & Post-Campaign", () => {
  it("defines cinematics, loadout options, replay archive, secret endings, and post-campaign chapters", () => {
    expect(CINEMATIC_SCENES.length).toBe(3);
    expect(MISSION_LOADOUT_OPTIONS.length).toBe(3);
    expect(REPLAYABLE_MISSION_ARCHIVE.length).toBe(3);
    expect(SECRET_ENDINGS.length).toBe(2);
    expect(POST_CAMPAIGN_CHAPTERS.length).toBe(2);
  });

  it("plays cinematics, configures loadout, replays missions, unlocks endings, and advances post-campaign", () => {
    let state = createInitialMoonBatch20State();
    state = playCinematicScene(state, "cin_losh").next;
    expect(state.watchedCinematicIds).toContain("cin_losh");

    state = selectLoadoutItem(state, "suit", "Gold-Foil Rad Suit");
    expect(state.loadout.suit).toBe("Gold-Foil Rad Suit");

    state = replayArchivedMission(state, "rep_hq").next;
    expect(state.replayedMissionIds).toContain("rep_hq");

    state = unlockSecretEnding(state, "end_covenant").next;
    expect(state.unlockedEndingIds).toContain("end_covenant");

    state = advancePostCampaign(state, "post_helios").next;
    expect(state.completedPostCampaignIds).toContain("post_helios");
  });
});
