import { describe, expect, it } from "vitest";
import {
  applyObjectImpulse,
  createInitialMoonBatch43State,
  fractureWorldProp,
  setCrowdMode,
  setShadowTier,
  setVegetationWind,
} from "./phase14_211_215";

describe("Batch 43 (Phases 211–215): Vegetation, Crowds, Destruction, Mass Physics & Shadows", () => {
  it("updates wind, crowd mode, and selective prop fracture state", () => {
    let state = createInitialMoonBatch43State();
    state = setVegetationWind(state, "monsoon-gust");
    state = setCrowdMode(state, "rain-shelter");
    state = fractureWorldProp(state, "crater-ice-crust");

    expect(state.windPresetId).toBe("monsoon-gust");
    expect(state.crowdModeId).toBe("rain-shelter");
    expect(state.fracturedPropIds).toContain("crater-ice-crust");
  });

  it("computes mass-dependent object impulse and updates adaptive shadow tier", () => {
    let state = createInitialMoonBatch43State();
    state = applyObjectImpulse(state, "eva-canister", 60);
    expect(state.lastImpulseMeters).toBe(5);

    state = applyObjectImpulse(state, "basalt-boulder", 80);
    expect(state.lastImpulseMeters).toBe(1);

    state = setShadowTier(state, "medium");
    expect(state.shadowTierId).toBe("medium");
  });
});
