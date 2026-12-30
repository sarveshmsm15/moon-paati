import { describe, expect, it } from "vitest";
import {
  ALIEN_SPECIES_CATALOG,
  ALIEN_STEALTH_MISSIONS,
  ALIEN_TERRITORIES,
  ALIEN_TRACK_CLUES,
  BOSS_BEHAVIOUR_PHASES,
  advanceBossEncounter,
  catalogAlienSpecies,
  completeStealthMission,
  contestAlienTerritory,
  createInitialMoonBatch11State,
  scanAlienTrack,
} from "./phase14_051_055";

describe("Phase 14 Batch 11 (Phases 051–055): Alien Species, Territories, Bosses, Stealth & Tracking", () => {
  it("defines species, territories, 3 boss phases, stealth missions, and tracking clues", () => {
    expect(ALIEN_SPECIES_CATALOG.length).toBe(3);
    expect(ALIEN_TERRITORIES.length).toBe(3);
    expect(BOSS_BEHAVIOUR_PHASES.length).toBe(3);
    expect(ALIEN_STEALTH_MISSIONS.length).toBe(2);
    expect(ALIEN_TRACK_CLUES.length).toBe(3);
  });

  it("progresses species cataloging, territory pacification, multi-stage boss, stealth, and tracking", () => {
    let state = createInitialMoonBatch11State();

    const sp = catalogAlienSpecies(state, "sp_stalker");
    expect(sp.ok).toBe(true);
    state = sp.next;
    expect(state.catalogedSpeciesIds).toContain("sp_stalker");

    const terr = contestAlienTerritory(state, "terr_imbr");
    expect(terr.ok).toBe(true);
    state = terr.next;
    expect(state.pacifiedTerritoryIds).toContain("terr_imbr");

    state = advanceBossEncounter(state, 40).next;
    expect(state.bossStage).toBe(2);
    state = advanceBossEncounter(state, 35).next;
    expect(state.bossStage).toBe(3);
    state = advanceBossEncounter(state, 35).next;
    expect(state.bossDefeated).toBe(true);

    const stl = completeStealthMission(state, "stl_relay");
    expect(stl.ok).toBe(true);
    state = stl.next;
    expect(state.completedStealthIds).toContain("stl_relay");

    const trk = scanAlienTrack(state, "trk_claw");
    expect(trk.ok).toBe(true);
    state = trk.next;
    expect(state.scannedTrackIds).toContain("trk_claw");
  });
});
