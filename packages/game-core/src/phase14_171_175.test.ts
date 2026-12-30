import { describe, expect, it } from "vitest";
import {
  activateSecuritySystem,
  createInitialMoonBatch35State,
  curateExhibitionDisplay,
  installEngineUpgrade,
  installNavUpgrade,
  runPerimeterDrill,
  unlockMuseumMilestone,
} from "./phase14_171_175";

describe("Batch 35 (Phases 171–175): Engine, Nav, Security, Exhibition & Museum", () => {
  it("installs spacecraft engine and navigation upgrades", () => {
    let state = createInitialMoonBatch35State();
    state = installEngineUpgrade(state, "ion-injector");
    state = installNavUpgrade(state, "lidar-hazard-array");
    expect(state.installedEngineIds).toContain("ion-injector");
    expect(state.installedNavIds).toContain("lidar-hazard-array");
  });

  it("activates base security, curates exhibition displays, and unlocks museum milestones", () => {
    let state = createInitialMoonBatch35State();
    state = activateSecuritySystem(state, "perimeter-lidar-fence");
    state = runPerimeterDrill(state);
    expect(state.activeSecurityIds).toContain("perimeter-lidar-fence");
    expect(state.perimeterDrillPassed).toBe(true);

    state = curateExhibitionDisplay(state, "alien-glyph-case");
    state = unlockMuseumMilestone(state, "500-component-vault");
    expect(state.curatedExhibitIds).toContain("alien-glyph-case");
    expect(state.unlockedMilestoneIds).toContain("500-component-vault");
  });
});
