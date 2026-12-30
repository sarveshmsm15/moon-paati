import { describe, expect, it } from "vitest";
import {
  createInitialMoonBatch44State,
  inspectArtifact,
  repairSpacesuit,
  setInstrumentMode,
  setVisorCoating,
  toggleVisorFx,
  wipeVisorClean,
} from "./phase14_216_220";

describe("Batch 44 (Phases 216–220): Inspection, Helmet Reflections, Visor FX, Suit & Instruments", () => {
  it("inspects artifacts, updates helmet coating, and cleans visor effects", () => {
    let state = createInitialMoonBatch44State();
    state = inspectArtifact(state, "alien-harmonic-prism");
    state = setVisorCoating(state, "polar-polarized");
    state = wipeVisorClean(state);
    state = toggleVisorFx(state);

    expect(state.inspectedArtifactId).toBe("alien-harmonic-prism");
    expect(state.visorCoatingId).toBe("polar-polarized");
    expect(state.visorFogPct).toBe(0);
    expect(state.visorFxEnabled).toBe(false);
  });

  it("repairs spacesuit visual damage and switches cockpit instrument modes", () => {
    let state = createInitialMoonBatch44State();
    state = repairSpacesuit(state);
    state = setInstrumentMode(state, "power");

    expect(state.suitIntegrityPct).toBe(100);
    expect(state.instrumentMode).toBe("power");
  });
});
