import { describe, expect, it } from "vitest";
import {
  CIVILISATION_RECORDS,
  ENEMY_WEAKNESS_PROFILES,
  NON_LETHAL_TOOLS,
  OXYGEN_SURVIVAL_MISSIONS,
  archiveCivilisationRecord,
  captureOrganismNonLethal,
  completeOxygenMission,
  createInitialMoonBatch15State,
  discoverEnemyWeakness,
  setEcosystemBalance,
} from "./phase14_071_075";

describe("Phase 14 Batch 15 (Phases 071–075): Non-Lethal, Weaknesses, O2 Missions, Civilisation & Ecosystem", () => {
  it("defines non-lethal tools, weakness profiles, O2 missions, and civilisation records", () => {
    expect(NON_LETHAL_TOOLS.length).toBe(2);
    expect(ENEMY_WEAKNESS_PROFILES.length).toBe(3);
    expect(OXYGEN_SURVIVAL_MISSIONS.length).toBe(2);
    expect(CIVILISATION_RECORDS.length).toBe(3);
  });

  it("supports non-lethal capture, weakness discovery, O2 missions, history archive, and ecosystem simulation", () => {
    let state = createInitialMoonBatch15State();

    state = captureOrganismNonLethal(state, "tool_stasis").next;
    state = captureOrganismNonLethal(state, "tool_pacifier").next;
    expect(state.ecosystemState).toBe("Symbiotic Bloom");

    state = discoverEnemyWeakness(state, "wk_stalker").next;
    expect(state.discoveredWeaknessIds).toContain("wk_stalker");

    state = completeOxygenMission(state, "o2m_trench").next;
    expect(state.completedO2MissionIds).toContain("o2m_trench");

    state = archiveCivilisationRecord(state, "civ_obelisk").next;
    expect(state.archivedRecordIds).toContain("civ_obelisk");

    state = setEcosystemBalance(state, "Balanced");
    expect(state.ecosystemState).toBe("Balanced");
  });
});
