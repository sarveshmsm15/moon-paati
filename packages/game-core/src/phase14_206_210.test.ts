import { describe, expect, it } from "vitest";
import {
  createInitialMoonBatch42State,
  recordFootprintStep,
  setSpatialAudioEnv,
  setSuspensionProfile,
  setTerrainSlopeAngle,
  triggerWaterRipple,
} from "./phase14_206_210";

describe("Batch 42 (Phases 206–210): Suspension, Footprints, Terrain Gait, Spatial Audio & Water", () => {
  it("updates suspension profiles, records surface footprints, and adapts slope angle", () => {
    let state = createInitialMoonBatch42State();
    state = setSuspensionProfile(state, "polar-soft-damp");
    state = recordFootprintStep(state, "marina-sand");
    state = setTerrainSlopeAngle(state, 24);

    expect(state.suspensionProfileId).toBe("polar-soft-damp");
    expect(state.activeSurfaceId).toBe("marina-sand");
    expect(state.footprintStepsCount).toBe(5);
    expect(state.terrainSlopeDeg).toBe(24);
  });

  it("configures spatial audio occlusion and triggers water ripples", () => {
    let state = createInitialMoonBatch42State();
    state = setSpatialAudioEnv(state, "dome-interior");
    state = triggerWaterRipple(state);

    expect(state.spatialAudioEnvId).toBe("dome-interior");
    expect(state.waterRippleCount).toBe(2);
  });
});
