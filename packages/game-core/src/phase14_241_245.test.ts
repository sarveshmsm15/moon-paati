import { describe, expect, it } from "vitest";
import {
  catalogRareAlien,
  createInitialMoonBatch49State,
  curateMuseumHall,
  investigateMysteryStage,
  joinSeasonalWorldEvent,
  recordJournalEntry,
} from "./phase14_241_245";

describe("Batch 49 (Phases 241–245): Seasonal Events, Mysteries, Rare Aliens, Journal & Museum", () => {
  it("joins seasonal world events, advances mysteries, and catalogs rare alien species", () => {
    let state = createInitialMoonBatch49State();
    state = joinSeasonalWorldEvent(state, "polar-aurora-surge");
    state = investigateMysteryStage(state, "shackleton-echo-pulse");
    state = catalogRareAlien(state, "luminous-selenite");

    expect(state.joinedWorldEventIds).toContain("polar-aurora-surge");
    expect(state.mysteryStages["shackleton-echo-pulse"]).toBe(2);
    expect(state.catalogedAlienIds).toContain("luminous-selenite");
  });

  it("records planetary discovery journal entries and curates museum halls", () => {
    let state = createInitialMoonBatch49State();
    state = recordJournalEntry(state, "j-selenite");
    state = curateMuseumHall(state, "alien-artifact-gallery");

    expect(state.recordedJournalIds).toContain("j-selenite");
    expect(state.curatedHallIds).toContain("alien-artifact-gallery");
  });
});
