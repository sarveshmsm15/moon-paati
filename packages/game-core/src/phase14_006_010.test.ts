import { describe, expect, it } from "vitest";
import {
  AIRPORT_FLIGHT_ROUTES,
  CITY_SERVICE_ROBOTS,
  HOLOGRAPHIC_ADS,
  PORT_CARGO_MANIFESTS,
  checkInAirportFlight,
  createInitialAirportState,
  createInitialPortState,
  createInitialSmartBuildings,
  dispatchPortCargo,
  updateSmartBuilding,
} from "./phase14_006_010";

describe("Phases 006–010 — Airport, Port, Smart Buildings, Holograms & Service Robots", () => {
  it("Phase 006: checks in and clears security for regional flights", () => {
    const s0 = createInitialAirportState();
    const res = checkInAirportFlight(s0, AIRPORT_FLIGHT_ROUTES[0].id);
    expect(res.ok).toBe(true);
    expect(res.next.securityCleared).toBe(true);
    expect(res.next.flightsCompleted).toBe(1);
    expect(res.route?.regionId).toBe("dl");
  });

  it("Phase 007: dispatches port cargo manifests once and awards credits", () => {
    const p0 = createInitialPortState();
    const r1 = dispatchPortCargo(p0, PORT_CARGO_MANIFESTS[0].id);
    expect(r1.ok).toBe(true);
    expect(r1.next.totalCreditsEarned).toBe(150);
    const dup = dispatchPortCargo(r1.next, PORT_CARGO_MANIFESTS[0].id);
    expect(dup.ok).toBe(false);
  });

  it("Phase 008: updates smart building elevator floor, access card & lighting mode", () => {
    const sb0 = createInitialSmartBuildings();
    const sb1 = updateSmartBuilding(sb0, "hq", { currentFloor: 3, lightingMode: "eco", accessCardUnlocked: false });
    expect(sb1.hq.currentFloor).toBe(3);
    expect(sb1.hq.lightingMode).toBe("eco");
    expect(sb1.hq.accessCardUnlocked).toBe(false);
    const clamped = updateSmartBuilding(sb1, "hq", { currentFloor: 99 });
    expect(clamped.hq.currentFloor).toBe(4);
  });

  it("Phase 009 & 010: defines fictional holographic ads and 4 city service robots", () => {
    expect(HOLOGRAPHIC_ADS.length).toBeGreaterThanOrEqual(4);
    expect(CITY_SERVICE_ROBOTS.map((r) => r.role)).toEqual(["cleaning", "delivery", "security", "maintenance"]);
  });
});
