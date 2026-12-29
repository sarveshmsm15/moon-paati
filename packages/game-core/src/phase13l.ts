/**
 * PHASE 13L — THIRD-PERSON CAMERA COLLISION (AABB SLAB SOLVER) & EXTENDED CAMERA PREFS
 * Pure TypeScript, zero-DOM-dependency core reusing Phase 13B SpatialColliderGrid.
 * Avoids expensive full-scene mesh raycasting every frame.
 */

import type { EarthColliderDef, SpatialColliderGrid } from "./earthCollision";

export type CameraSmoothingPreset = "low" | "normal" | "high";
export type CameraFollowMode = "standard" | "soft";

export interface ExtendedCameraPrefs {
  sensitivity: number; // 0.4..2.0
  distance: number; // 5.5..14.0
  height: number; // 2.4..6.5
  invertY: boolean;
  invertX: boolean;
  smoothing: CameraSmoothingPreset;
  followMode: CameraFollowMode;
  collisionEnabled: boolean;
}

export const DEFAULT_EXTENDED_CAMERA_PREFS: ExtendedCameraPrefs = {
  sensitivity: 1.0,
  distance: 9.2,
  height: 4.2,
  invertY: false,
  invertX: false,
  smoothing: "normal",
  followMode: "standard",
  collisionEnabled: true,
};

export function migrateExtendedCameraPrefs(raw: unknown): ExtendedCameraPrefs {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_EXTENDED_CAMERA_PREFS };
  const o = raw as Partial<ExtendedCameraPrefs>;
  const smoothing: CameraSmoothingPreset =
    o.smoothing === "low" || o.smoothing === "normal" || o.smoothing === "high"
      ? o.smoothing
      : DEFAULT_EXTENDED_CAMERA_PREFS.smoothing;
  const followMode: CameraFollowMode =
    o.followMode === "standard" || o.followMode === "soft"
      ? o.followMode
      : DEFAULT_EXTENDED_CAMERA_PREFS.followMode;
  return {
    sensitivity:
      typeof o.sensitivity === "number" && Number.isFinite(o.sensitivity)
        ? Math.max(0.4, Math.min(2.0, o.sensitivity))
        : DEFAULT_EXTENDED_CAMERA_PREFS.sensitivity,
    distance:
      typeof o.distance === "number" && Number.isFinite(o.distance)
        ? Math.max(5.5, Math.min(14.0, o.distance))
        : DEFAULT_EXTENDED_CAMERA_PREFS.distance,
    height:
      typeof o.height === "number" && Number.isFinite(o.height)
        ? Math.max(2.4, Math.min(6.5, o.height))
        : DEFAULT_EXTENDED_CAMERA_PREFS.height,
    invertY: Boolean(o.invertY),
    invertX: Boolean(o.invertX),
    smoothing,
    followMode,
    collisionEnabled: typeof o.collisionEnabled === "boolean" ? o.collisionEnabled : true,
  };
}

export function getSmoothingRate(smoothing: CameraSmoothingPreset, followMode: CameraFollowMode): number {
  const base = smoothing === "low" ? 14 : smoothing === "high" ? 4.5 : 8.5;
  return followMode === "soft" ? base * 0.72 : base;
}

/**
 * 2D/3D segment-vs-AABB slab intersection returning entry t in [0, 1] or null.
 */
function intersectSegmentAABB(
  ox: number,
  oy: number,
  oz: number,
  dx: number,
  dy: number,
  dz: number,
  c: EarthColliderDef
): number | null {
  let tMin = 0;
  let tMax = 1;

  // X slab
  if (Math.abs(dx) < 1e-6) {
    if (ox < c.minX || ox > c.maxX) return null;
  } else {
    const inv = 1 / dx;
    let t1 = (c.minX - ox) * inv;
    let t2 = (c.maxX - ox) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Z slab
  if (Math.abs(dz) < 1e-6) {
    if (oz < c.minZ || oz > c.maxZ) return null;
  } else {
    const inv = 1 / dz;
    let t1 = (c.minZ - oz) * inv;
    let t2 = (c.maxZ - oz) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  // Y slab (0..collider.height)
  if (Math.abs(dy) < 1e-6) {
    if (oy < 0 || oy > c.height) return null;
  } else {
    const inv = 1 / dy;
    let t1 = (0 - oy) * inv;
    let t2 = (c.height - oy) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }

  return tMin >= 0 && tMin <= 1 ? tMin : null;
}

export interface CameraCollisionResult {
  x: number;
  y: number;
  z: number;
  obstructed: boolean;
  hitDistance: number;
  closeFollowFallback: boolean;
}

/**
 * Resolves safe third-person camera coordinates against nearby SpatialColliderGrid solids.
 * Never forces minDistance through a wall in narrow corridors/rooms (clamps to physical
 * wall clearance with a controlled close-follow fallback).
 */
export function resolveCameraCollision(params: {
  originX: number;
  originY: number;
  originZ: number;
  desiredX: number;
  desiredY: number;
  desiredZ: number;
  grid: SpatialColliderGrid;
  safetyMargin?: number;
  minDistance?: number;
  absoluteMinDistance?: number;
}): CameraCollisionResult {
  const {
    originX,
    originY,
    originZ,
    desiredX,
    desiredY,
    desiredZ,
    grid,
    safetyMargin = 0.45,
    minDistance = 2.2,
    absoluteMinDistance = 0.65,
  } = params;

  const dx = desiredX - originX;
  const dy = desiredY - originY;
  const dz = desiredZ - originZ;
  const fullDist = Math.hypot(dx, dy, dz);
  if (fullDist < 0.1) {
    return { x: desiredX, y: desiredY, z: desiredZ, obstructed: false, hitDistance: fullDist, closeFollowFallback: false };
  }

  const queryRadius = Math.max(Math.abs(dx), Math.abs(dz)) + 2.0;
  const candidates = grid.queryNearby(
    (originX + desiredX) * 0.5,
    (originZ + desiredZ) * 0.5,
    queryRadius * 0.5
  );

  let bestT = 1.0;
  for (const c of candidates) {
    if (c.category === "dynamic") continue; // don't snap violently to passing cars
    const t = intersectSegmentAABB(originX, originY, originZ, dx, dy, dz, c);
    if (t !== null && t < bestT) {
      bestT = t;
    }
  }

  if (bestT >= 1.0) {
    return { x: desiredX, y: desiredY, z: desiredZ, obstructed: false, hitDistance: fullDist, closeFollowFallback: false };
  }

  const physicalClearance = Math.max(0, bestT * fullDist - safetyMargin);
  const closeFollowFallback = physicalClearance < minDistance;
  // Never push the camera past physical wall clearance in narrow hallways/rooms
  const safeDist = Math.max(
    Math.min(absoluteMinDistance, bestT * fullDist * 0.85),
    physicalClearance
  );
  const scale = safeDist / fullDist;
  const liftY = closeFollowFallback ? (1 - safeDist / minDistance) * 0.45 : 0;
  return {
    x: originX + dx * scale,
    y: Math.max(1.2, originY + dy * scale + liftY),
    z: originZ + dz * scale,
    obstructed: true,
    hitDistance: safeDist,
    closeFollowFallback,
  };
}
