import { describe, expect, it } from "vitest";
import {
  AUTONOMOUS_TAXI_ROUTES,
  CITY_BUS_ROUTES,
  GROUND_VEHICLE_FLEET,
  boardTransitBus,
  bookAutonomousTaxi,
  createInitialMoonBatch26State,
  runSportsTimeTrial,
  selectGroundVehicle,
} from "./phase14_126_130";

describe("Phase 14 Batch 26 (Phases 126–130): Vehicles, Sports GT, Auto-Taxis & City Buses", () => {
  it("defines ground vehicles, autonomous taxi routes, and city bus schedules", () => {
    expect(GROUND_VEHICLE_FLEET.length).toBe(3);
    expect(AUTONOMOUS_TAXI_ROUTES.length).toBe(2);
    expect(CITY_BUS_ROUTES.length).toBe(2);
  });

  it("selects vehicles, runs sports time trial, books taxi, and boards bus", () => {
    let state = createInitialMoonBatch26State();
    state = selectGroundVehicle(state, "veh_ebike");
    expect(state.activeVehicleId).toBe("veh_ebike");

    state = runSportsTimeTrial(state);
    expect(state.activeVehicleId).toBe("veh_apex");
    expect(state.sportsTrialsCompleted).toBe(1);

    state = bookAutonomousTaxi(state, "taxi_hq");
    expect(state.bookedTaxiId).toBe("taxi_hq");

    state = boardTransitBus(state, "bus_b1");
    expect(state.boardedBusId).toBe("bus_b1");
  });
});
