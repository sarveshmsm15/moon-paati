import { describe, expect, it } from "vitest";
import {
  assembleWorkshopProject,
  createInitialMoonBatch31State,
  expandHqModule,
  placeQuartersItem,
  processRawMaterial,
  setQuartersTheme,
  upgradeResearchLab,
} from "./phase14_151_155";

describe("Batch 31 (Phases 151–155): Wildarion HQ, Labs, Quarters, Workshop & Refinery", () => {
  it("expands Wildarion Space HQ modules and upgrades research lab capacity", () => {
    let state = createInitialMoonBatch31State();
    state = expandHqModule(state, "mission-ops");
    expect(state.expandedHqIds).toContain("mission-ops");

    state = upgradeResearchLab(state, "spectrometer-array");
    expect(state.installedLabIds).toContain("spectrometer-array");
    expect(state.researchCapacity).toBe(60);
  });

  it("customises Astronaut Quarters while preserving City School LOSH frame", () => {
    let state = createInitialMoonBatch31State();
    expect(state.placedQuartersIds).toContain("losh-photo");
    state = placeQuartersItem(state, "star-holo");
    state = setQuartersTheme(state, "#38BDF8");
    expect(state.placedQuartersIds).toContain("star-holo");
    expect(state.quartersThemeHex).toBe("#38BDF8");
  });

  it("processes raw lunar materials into titanium alloy and assembles workshop parts", () => {
    let state = createInitialMoonBatch31State();
    state = processRawMaterial(state, "regolith-to-titanium");
    expect(state.rawRegolith).toBe(4);
    expect(state.titaniumAlloy).toBe(4);

    state = assembleWorkshopProject(state, "thruster-nozzle");
    expect(state.titaniumAlloy).toBe(2);
    expect(state.assembledProjectIds).toContain("thruster-nozzle");
  });
});
