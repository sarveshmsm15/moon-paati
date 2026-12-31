import { describe, expect, it } from "vitest";
import {
  createInitialMoonBatch45State,
  discoverStoryClue,
  emitImmersionEvent,
  generateControlledMission,
  setActiveHoloScreen,
  updateVrReadinessConfig,
} from "./phase14_221_225";

describe("Batch 45 (Phases 221–225): Holo UI, Env Storytelling, Procedural Missions, VR Arch & Immersion Bus", () => {
  it("switches holo screens, discovers environmental clues, and generates coherent missions", () => {
    let state = createInitialMoonBatch45State();
    state = setActiveHoloScreen(state, "bharat-36-map");
    state = discoverStoryClue(state, "abandoned-rover-log");
    state = generateControlledMission(state, 1);

    expect(state.activeHoloScreen).toBe("bharat-36-map");
    expect(state.discoveredClueIds).toContain("abandoned-rover-log");
    expect(state.generatedMissions[0].location).toBe("Mare Tranquillitatis");
  });

  it("configures modular VR readiness and emits unified immersion events", () => {
    let state = createInitialMoonBatch45State();
    state = updateVrReadinessConfig(state, false, 90);
    state = emitImmersionEvent(state, "discovery-chime");

    expect(state.vrComfortVignette).toBe(false);
    expect(state.vrSnapTurnDeg).toBe(90);
    expect(state.lastImmersionEvent).toBe("discovery-chime");
    expect(state.immersionEventCount).toBe(1);
  });
});
