import { describe, expect, it } from "vitest";
import {
  CELESTIAL_DESTINATIONS,
  FLIGHT_SEQUENCE_STAGES,
  advanceFlightSequence,
  createInitialMoonBatch29State,
  refuelAndRecharge,
  repairVehicleHull,
  toggleCockpitSwitch,
} from "./phase14_141_145";

describe("Phase 14 Batch 29 (Phases 141–145): Cockpit, Launch/Landing, Space Nav, Fuel & Repair", () => {
  it("defines 4 flight stages and 3 celestial destinations", () => {
    expect(FLIGHT_SEQUENCE_STAGES.length).toBe(4);
    expect(CELESTIAL_DESTINATIONS.length).toBe(3);
  });

  it("toggles cockpit switches, advances flight, refuels, and repairs hull", () => {
    let state = createInitialMoonBatch29State();
    state = toggleCockpitSwitch(state, "transponder");
    expect(state.cockpitSwitches.transponder).toBe(true);

    state = advanceFlightSequence(state);
    expect(state.flightStageIndex).toBe(1);

    state = refuelAndRecharge(state);
    expect(state.fuelPct).toBe(100);
    expect(state.energyPct).toBe(100);

    state = repairVehicleHull(state);
    expect(state.hullIntegrityPct).toBe(100);
  });
});
