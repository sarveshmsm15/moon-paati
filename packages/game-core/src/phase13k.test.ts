import { describe, expect, it } from "vitest";
import {
  MALL_FLOOR_HEIGHT,
  SCHOOL_UPPER_FLOOR_Y,
  applyJoystickDeadzone,
  detectQualityProfile,
  migrateCameraPrefs,
  resolveMallGuidance,
  resolveSchoolGuidance,
} from "./index";

describe("Phase 13K — Floor-Specific Indoor Navigation", () => {
  it("guides Rex up the East Staircase when targeting upper-floor City School rooms", () => {
    const up = resolveSchoolGuidance({
      playerX: 0,
      playerY: 0,
      playerZ: 7.5,
      targetRoomId: "sch_comp_lab",
    });
    expect(up?.floorChange).toBe("up");
    expect(up?.currentFloor).toBe(0);
    expect(up?.targetFloor).toBe(1);
    expect(up?.instruction).toContain("UP");

    const onFloor = resolveSchoolGuidance({
      playerX: 12,
      playerY: SCHOOL_UPPER_FLOOR_Y,
      playerZ: -2,
      targetRoomId: "sch_comp_lab",
    });
    expect(onFloor?.floorChange).toBeNull();
    expect(onFloor?.instruction).toContain("Computer Laboratory");
  });

  it("guides Rex across T. Nagar Mall escalators to the 2F Food Court", () => {
    const gf = resolveMallGuidance({ playerX: 0, playerY: 0, playerZ: 5, targetShopId: "m_food" });
    expect(gf?.floorChange).toBe("up");
    expect(gf?.instruction).toContain("East Escalator");

    const f1 = resolveMallGuidance({ playerX: 0, playerY: MALL_FLOOR_HEIGHT, playerZ: 0, targetShopId: "m_food" });
    expect(f1?.floorChange).toBe("up");
    expect(f1?.instruction).toContain("West Escalator");

    const f2 = resolveMallGuidance({ playerX: 0, playerY: MALL_FLOOR_HEIGHT * 2, playerZ: 0, targetShopId: "m_food" });
    expect(f2?.floorChange).toBeNull();
    expect(f2?.instruction).toContain("Mylapore Food Court");
  });
});

describe("Phase 13K — Mobile Controls, Quality Profile & Camera Prefs", () => {
  it("applies joystick dead-zone and normalizes radial magnitude", () => {
    expect(applyJoystickDeadzone(0.05, 0.05).magnitude).toBe(0);
    const full = applyJoystickDeadzone(2, 0);
    expect(full.magnitude).toBeCloseTo(1, 4);
    expect(full.x).toBeCloseTo(1, 4);
  });

  it("selects capability-aware quality profiles and clamps camera prefs safely", () => {
    expect(detectQualityProfile({ viewportWidth: 390, hardwareConcurrency: 4, deviceMemoryGb: 2 })).toBe("low");
    expect(detectQualityProfile({ viewportWidth: 1440, hardwareConcurrency: 8, deviceMemoryGb: 16 })).toBe("high");
    const prefs = migrateCameraPrefs({ sensitivity: 9, distance: 2, invertY: true });
    expect(prefs.sensitivity).toBe(2.0);
    expect(prefs.distance).toBe(6.0);
    expect(prefs.invertY).toBe(true);
  });
});
