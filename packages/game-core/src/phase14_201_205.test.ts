import { describe, expect, it } from "vitest";
import {
  createInitialMoonBatch41State,
  setDaylightPhase,
  setLightingRigQuality,
  setRainQuality,
  setWeatherPreset,
  toggleVolumetricFog,
} from "./phase14_201_205";

describe("Batch 41 (Phases 201–205): Weather, Rain PBR, Volumetric Fog, Lighting & Daylight", () => {
  it("switches weather presets, updates rain wetness, and toggles volumetric fog", () => {
    let state = createInitialMoonBatch41State();
    state = setWeatherPreset(state, "monsoon-rain");
    expect(state.weatherId).toBe("monsoon-rain");
    expect(state.rainWetness).toBe(0.95);

    state = setRainQuality(state, "high");
    state = toggleVolumetricFog(state);
    expect(state.rainQuality).toBe("high");
    expect(state.fogEnabled).toBe(false);
  });

  it("adjusts advanced IBL lighting quality and daylight colour phases", () => {
    let state = createInitialMoonBatch41State();
    state = setLightingRigQuality(state, "low");
    state = setDaylightPhase(state, "golden-hour");

    expect(state.iblIntensity).toBe(0.5);
    expect(state.daylightPhaseId).toBe("golden-hour");
  });
});
