import { describe, expect, it } from "vitest";
import {
  DEFAULT_EXTENDED_CAMERA_PREFS,
  SpatialColliderGrid,
  getSmoothingRate,
  migrateExtendedCameraPrefs,
  resolveCameraCollision,
} from "./index";

describe("Phase 13L — Third-Person Camera Collision (AABB Slab Solver)", () => {
  it("pulls the camera forward when a solid building wall blocks the view", () => {
    const grid = new SpatialColliderGrid(12);
    grid.register({
      id: "wall_1",
      districtId: "adyar",
      category: "solid",
      shape: "aabb",
      minX: -5,
      maxX: 5,
      minZ: 4,
      maxZ: 6,
      height: 8,
    });

    const res = resolveCameraCollision({
      originX: 0,
      originY: 1.55,
      originZ: 0,
      desiredX: 0,
      desiredY: 3.5,
      desiredZ: 10,
      grid,
      safetyMargin: 0.45,
      minDistance: 2.2,
    });
    expect(res.obstructed).toBe(true);
    expect(res.z).toBeLessThan(4.0);
    expect(res.hitDistance).toBeGreaterThanOrEqual(2.2);
  });

  it("ignores dynamic vehicles and returns full distance when unobstructed", () => {
    const grid = new SpatialColliderGrid(12);
    grid.register({
      id: "car_dyn",
      districtId: "_dynamic",
      category: "dynamic",
      shape: "circle",
      minX: -2,
      maxX: 2,
      minZ: 4,
      maxZ: 6,
      centerX: 0,
      centerZ: 5,
      radius: 1.5,
      height: 2,
    });

    const res = resolveCameraCollision({
      originX: 0,
      originY: 1.55,
      originZ: 0,
      desiredX: 0,
      desiredY: 3.5,
      desiredZ: 10,
      grid,
    });
    expect(res.obstructed).toBe(false);
    expect(res.z).toBe(10);
  });

  it("clamps safely inside narrow corridors without forcing minDistance through a close wall", () => {
    const grid = new SpatialColliderGrid(10);
    grid.register({
      id: "narrow_wall",
      districtId: "sch_int",
      category: "solid",
      shape: "aabb",
      minX: -4,
      maxX: 4,
      minZ: 1.6,
      maxZ: 2.2,
      height: 5,
    });
    const res = resolveCameraCollision({
      originX: 0,
      originY: 1.55,
      originZ: 0,
      desiredX: 0,
      desiredY: 3.2,
      desiredZ: 6.5,
      grid,
      safetyMargin: 0.35,
      minDistance: 2.2,
    });
    expect(res.obstructed).toBe(true);
    expect(res.closeFollowFallback).toBe(true);
    // Must stay strictly in front of the wall at z=1.6 (never pushed through it!)
    expect(res.z).toBeLessThan(1.6);
  });
});

describe("Phase 13L — Extended Camera Preferences Migration", () => {
  it("clamps invalid values safely and computes smoothing rates", () => {
    const m = migrateExtendedCameraPrefs({
      sensitivity: 99,
      distance: 1,
      height: 40,
      invertY: true,
      smoothing: "high",
      followMode: "soft",
      collisionEnabled: false,
    });
    expect(m.sensitivity).toBe(2.0);
    expect(m.distance).toBe(5.5);
    expect(m.height).toBe(6.5);
    expect(m.invertY).toBe(true);
    expect(m.collisionEnabled).toBe(false);
    expect(getSmoothingRate("low", "standard")).toBeGreaterThan(getSmoothingRate("high", "soft"));
    expect(migrateExtendedCameraPrefs(null)).toEqual(DEFAULT_EXTENDED_CAMERA_PREFS);
  });
});
