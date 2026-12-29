import { describe, expect, it } from "vitest";
import {
  CHENNAI_STATIC_COLLIDERS,
  SpatialColliderGrid,
  computeStreamedDistricts,
  getSidewalkElevation,
  resolveAxisSeparatedCollision,
} from "./earthCollision";

describe("Phase 13B Chennai Collision, Sidewalk & Streaming", () => {
  it("prevents walking through buildings while allowing smooth axis-separated wall sliding", () => {
    const grid = new SpatialColliderGrid(24);
    for (const c of CHENNAI_STATIC_COLLIDERS) grid.register(c);

    // Approach Rex's Adyar Home (26, 110, halfW=6.2 -> minX=19.8) diagonally from the west
    const step = resolveAxisSeparatedCollision(19.1, 108, 20.5, 111.5, 0.55, grid);
    expect(step.collidedX).toBe(true);
    expect(step.x).toBe(19.1);
    expect(step.collidedZ).toBe(false);
    expect(step.z).toBe(111.5); // slid along the wall on Z!
  });

  it("registers and unregisters district colliders cleanly without duplicates", () => {
    const grid = new SpatialColliderGrid(24);
    for (const c of CHENNAI_STATIC_COLLIDERS) grid.register(c);
    const initial = grid.size;
    // Re-registering duplicate should not increase size
    grid.register(CHENNAI_STATIC_COLLIDERS[0]);
    expect(grid.size).toBe(initial);

    const removed = grid.unregisterDistrict("tnagar");
    expect(removed).toBeGreaterThanOrEqual(3);
    expect(grid.size).toBe(initial - removed);
  });

  it("returns 0.15m elevation on raised sidewalks and 0m on carriageway", () => {
    expect(getSidewalkElevation(9.2, 0)).toBe(0.15); // Anna Salai East sidewalk
    expect(getSidewalkElevation(0, 0)).toBe(0); // Anna Salai carriageway
    expect(getSidewalkElevation(12.6, 100)).toBe(0.15); // Adyar 5.5m lane sidewalk
  });

  it("streams nearby districts with hysteresis and keeps active player/mission districts", () => {
    const loaded = computeStreamedDistricts(16, 108, [], "spaceport");
    expect(loaded).toContain("adyar");
    expect(loaded).toContain("spaceport"); // active mission district preserved
    expect(loaded).not.toContain("egmore"); // far away
  });
});
