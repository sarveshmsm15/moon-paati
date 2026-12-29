import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import {
  CHENNAI_TRAFFIC_INTERSECTIONS,
  CITY_SCHOOL_ROOMS,
  INDIA_STATE_BORDER_PATHS,
  MALL_FLOOR_HEIGHT,
  SCHOOL_UPPER_FLOOR_Y,
  TNAGAR_MALL_SHOPS,
  buildMallColliders,
  buildSchoolColliders,
  computeTrafficVehicleStep,
  getMallFloorY,
  getSchoolFloorY,
  getTrafficSignalState,
  hasConflictingGreen,
} from "./phase13c";

describe("Phase 13C — Traffic Signals, City School, T. Nagar Mall & India Borders", () => {
  it("never gives conflicting NS and EW directions simultaneous GREEN across full cycle", () => {
    for (const intr of CHENNAI_TRAFFIC_INTERSECTIONS) {
      for (let t = 0; t < 60; t += 0.5) {
        const snap = getTrafficSignalState(intr, t);
        expect(hasConflictingGreen(snap)).toBe(false);
      }
    }
  });

  it("decelerates smoothly and stops vehicles before red stop line with queue headway", () => {
    const intr = CHENNAI_TRAFFIC_INTERSECTIONS[0]; // z=75, stopOffset=10.5 -> stopLine=64.5 for dir=+1
    // At t=20s, check when NS is RED
    let redTime = 0;
    while (redTime < 40 && getTrafficSignalState(intr, redTime).ns !== "RED") redTime += 1;
    expect(getTrafficSignalState(intr, redTime).ns).toBe("RED");

    const res = computeTrafficVehicleStep({
      vehicle: { pos: 58, speed: 9, dir: 1 },
      dt: 0.05,
      maxSpeed: 10,
      accel: 5,
      decel: 7,
      minBound: -200,
      maxBound: 200,
      axis: "ns",
      intersections: [intr],
      elapsedSec: redTime,
    });
    expect(res.next.speed).toBeLessThan(9); // smoothly decelerating
    expect(res.next.pos).toBeLessThan(65); // stays before stop line

    // Queue headway stops trailing car behind lead car
    const q = computeTrafficVehicleStep({
      vehicle: { pos: 50, speed: 8, dir: 1 },
      dt: 0.05,
      maxSpeed: 10,
      accel: 5,
      decel: 7,
      minBound: -200,
      maxBound: 200,
      axis: "ns",
      intersections: [],
      elapsedSec: 0,
      aheadVehiclePos: 57.5,
      queueHeadway: 7.5,
    });
    expect(q.next.speed).toBeLessThan(8);
  });

  it("provides multi-room walkable City School with stair elevation and colliders", () => {
    expect(CITY_SCHOOL_ROOMS.length).toBeGreaterThanOrEqual(12);
    expect(CITY_SCHOOL_ROOMS.some((r) => r.name.includes("Library"))).toBe(true);
    expect(CITY_SCHOOL_ROOMS.some((r) => r.name.includes("Computer"))).toBe(true);
    expect(getSchoolFloorY(14, -3.2, 2.0)).toBeCloseTo(SCHOOL_UPPER_FLOOR_Y, 1);
    expect(buildSchoolColliders().length).toBeGreaterThanOrEqual(6);
  });

  it("provides 3-floor T. Nagar Mall with accessible escalator/stair ramps", () => {
    expect(new Set(TNAGAR_MALL_SHOPS.map((s) => s.floor)).size).toBe(3);
    expect(getMallFloorY(13.5, -3.0, 2.5)).toBeCloseTo(MALL_FLOOR_HEIGHT, 1);
    expect(getMallFloorY(-13.5, 6.0, 6.2)).toBeCloseTo(MALL_FLOOR_HEIGHT * 2, 1);
    expect(buildMallColliders().length).toBeGreaterThanOrEqual(5);
  });

  it("maps SVG border paths for all 36 preserved India State/UT region IDs", () => {
    expect(Object.keys(INDIA_STATE_BORDER_PATHS)).toHaveLength(36);
    for (const reg of INDIA_REGIONS_36) {
      expect(INDIA_STATE_BORDER_PATHS[reg.id]).toBeTruthy();
    }
  });
});
