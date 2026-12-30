import { describe, expect, it } from "vitest";
import {
  EMERGENCY_FLEET,
  HEAVY_MINING_VEHICLES,
  MAGLEV_TRANSIT_LINES,
  SPECIALIST_ROVER_FLEET,
  createInitialMoonBatch27State,
  deployEmergencyFleetUnit,
  operateHeavyMiner,
  setHoverAltitude,
} from "./phase14_131_135";

describe("Phase 14 Batch 27 (Phases 131–135): Emergency Fleet, Rovers, Heavy Mining, Hovercraft & Maglev", () => {
  it("defines emergency units, specialist rovers, heavy miners, and maglev lines", () => {
    expect(EMERGENCY_FLEET.length).toBe(3);
    expect(SPECIALIST_ROVER_FLEET.length).toBe(3);
    expect(HEAVY_MINING_VEHICLES.length).toBe(2);
    expect(MAGLEV_TRANSIT_LINES.length).toBe(2);
  });

  it("dispatches emergency units, operates heavy miner, and clamps hover altitude", () => {
    let state = createInitialMoonBatch27State();
    state = deployEmergencyFleetUnit(state, "emg_amb");
    expect(state.dispatchedEmergencyIds).toContain("emg_amb");

    state = operateHeavyMiner(state, "min_excavator");
    expect(state.minedTons).toBe(18);

    state = setHoverAltitude(state, 3.5);
    expect(state.hoverAltitudeM).toBe(3.5);
    state = setHoverAltitude(state, 9.0);
    expect(state.hoverAltitudeM).toBe(4.5);
  });
});
