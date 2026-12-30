import { describe, expect, it } from "vitest";
import {
  CHARACTER_MEMORY_TRIGGERS,
  HIDDEN_STORY_CHAPTERS,
  LONG_RUNNING_MYSTERY_CLUES,
  LOSH_RELATIONSHIP_CHAPTERS,
  MULTI_PART_INVESTIGATION,
  advanceInvestigation,
  advanceLoshChapter,
  createInitialMoonBatch17State,
  discoverMysteryClue,
  recordCharacterMemory,
  unlockHiddenChapter,
} from "./phase14_081_085";

describe("Phase 14 Batch 17 (Phases 081–085): LOSH Story, Memory, Hidden Chapters, Investigations & Mysteries", () => {
  it("preserves LOSH City School first meeting and defines memory/chapters/mysteries", () => {
    expect(LOSH_RELATIONSHIP_CHAPTERS[0].location).toBe("Chennai City School");
    expect(CHARACTER_MEMORY_TRIGGERS.length).toBe(3);
    expect(HIDDEN_STORY_CHAPTERS.length).toBe(2);
    expect(MULTI_PART_INVESTIGATION.length).toBe(3);
    expect(LONG_RUNNING_MYSTERY_CLUES.length).toBe(3);
  });

  it("progresses LOSH storyline, character memories, hidden chapters, investigations, and mystery clues", () => {
    let state = createInitialMoonBatch17State();

    state = advanceLoshChapter(state).next;
    expect(state.loshStage).toBe(2);

    state = recordCharacterMemory(state, "mem_mitu_lab").next;
    expect(state.recordedMemoryIds).toContain("mem_mitu_lab");

    state = unlockHiddenChapter(state, "hid_freq").next;
    expect(state.unlockedHiddenChapterIds).toContain("hid_freq");

    state = advanceInvestigation(state).next;
    state = advanceInvestigation(state).next;
    state = advanceInvestigation(state).next;
    expect(state.investigationSolved).toBe(true);

    state = discoverMysteryClue(state, "mys_earth").next;
    expect(state.discoveredMysteryClueIds).toContain("mys_earth");
  });
});
