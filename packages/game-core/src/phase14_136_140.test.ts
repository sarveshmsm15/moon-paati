import { describe, expect, it } from "vitest";
import {
  AERIAL_DRONE_MODES,
  CARGO_SPACECRAFT_RUNS,
  INTERPLANETARY_SYSTEMS,
  SPACECRAFT_INTERIOR_ROOMS,
  calibrateInterplanetarySystem,
  createInitialMoonBatch28State,
  deployAerialDrone,
  inspectInteriorRoom,
  loadCargoSpacecraft,
} from "./phase14_136_140";

describe("Phase 14 Batch 28 (Phases 136–140): Drones, Personal/Cargo/Interplanetary Craft & Interior", () => {
  it("defines drone modes, cargo runs, interplanetary systems, and interior rooms", () => {
    expect(AERIAL_DRONE_MODES.length).toBe(4);
    expect(CARGO_SPACECRAFT_RUNS.length).toBe(2);
    expect(INTERPLANETARY_SYSTEMS.length).toBe(2);
    expect(SPACECRAFT_INTERIOR_ROOMS.length).toBe(3);
  });

  it("deploys drone, loads cargo, calibrates interplanetary drive, and inspects rooms", () => {
    let state = createInitialMoonBatch28State();
    state = deployAerialDrone(state, "Photography");
    expect(state.droneDeployed).toBe(true);
    expect(state.droneMode).toBe("Photography");

    state = loadCargoSpacecraft(state, "cgo_polar");
    expect(state.loadedCargoTons).toBe(45);

    state = calibrateInterplanetarySystem(state, "ip_ion");
    expect(state.calibratedSystemIds).toContain("ip_ion");

    state = inspectInteriorRoom(state, "rm_eng");
    expect(state.inspectedRoomIds).toContain("rm_eng");
  });
});
