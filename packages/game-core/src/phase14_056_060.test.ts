import { describe, expect, it } from "vitest";
import {
  BASE_DEFENSE_EMPLACEMENTS,
  CAMOUFLAGED_ALIENS,
  HOSTILE_PATROL_SQUADS,
  RESEARCHER_RESCUES,
  createInitialMoonBatch12State,
  neutralizePatrolSquad,
  reinforceBaseDefense,
  repelInvasionWave,
  rescueResearcher,
  revealCamouflagedAlien,
} from "./phase14_056_060";

describe("Phase 14 Batch 12 (Phases 056–060): Patrols, Camouflage, Base Defence, Rescue & Invasion", () => {
  it("defines patrols, camouflaged aliens, base defenses, and rescue missions", () => {
    expect(HOSTILE_PATROL_SQUADS.length).toBe(3);
    expect(CAMOUFLAGED_ALIENS.length).toBe(2);
    expect(BASE_DEFENSE_EMPLACEMENTS.length).toBe(2);
    expect(RESEARCHER_RESCUES.length).toBe(2);
  });

  it("handles patrol neutralization, camo reveal, defense reinforcement, rescue, and invasion repel", () => {
    let state = createInitialMoonBatch12State();

    state = neutralizePatrolSquad(state, "pat_rim").next;
    expect(state.neutralizedPatrolIds).toContain("pat_rim");

    state = revealCamouflagedAlien(state, "camo_mimic").next;
    expect(state.revealedCamoIds).toContain("camo_mimic");

    state = reinforceBaseDefense(state, "def_north").next;
    expect(state.reinforcedDefenseIds).toContain("def_north");

    state = rescueResearcher(state, "res_kavya").next;
    expect(state.rescuedResearcherIds).toContain("res_kavya");

    state = { ...state, invasionActive: true };
    state = repelInvasionWave(state);
    expect(state.invasionActive).toBe(false);
    expect(state.invasionWavesRepelled).toBe(1);
    expect(state.defenseScore).toBeGreaterThan(800);
  });
});
