/**
 * PHASE 13K — INDOOR FLOOR-SPECIFIC NAVIGATION, MOBILE JOYSTICK MATH & CAMERA PREFS
 * Pure TypeScript, zero-DOM-dependency core shared by EarthWorldScene, /earth, and Vitest.
 */

import {
  CITY_SCHOOL_ROOMS,
  MALL_FLOOR_HEIGHT,
  SCHOOL_LOSH_MEETING_POS,
  SCHOOL_UPPER_FLOOR_Y,
  TNAGAR_MALL_SHOPS,
} from "./phase13c";
import type { EffectQuality } from "./phase13e";

// ============================================================================
// 1. FLOOR-SPECIFIC INDOOR NAVIGATION (City School & T. Nagar Mall)
// ============================================================================

export interface IndoorGuidanceResult {
  waypointX: number;
  waypointY: number;
  waypointZ: number;
  targetFloor: number;
  currentFloor: number;
  floorChange: "up" | "down" | null;
  instruction: string;
  distanceM: number;
}

const SCHOOL_STAIR_BASE = { x: 14.5, z: 4.4 };
const SCHOOL_STAIR_TOP = { x: 14.5, z: -2.8 };

export function resolveSchoolGuidance(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  targetRoomId: string;
}): IndoorGuidanceResult | null {
  const room = CITY_SCHOOL_ROOMS.find((r) => r.id === params.targetRoomId);
  if (!room) return null;

  const currentFloor = params.playerY >= SCHOOL_UPPER_FLOOR_Y * 0.55 ? 1 : 0;
  const targetFloor = room.floor;
  const destX = room.id === "sch_library" ? SCHOOL_LOSH_MEETING_POS[0] : room.x;
  const destZ = room.id === "sch_library" ? SCHOOL_LOSH_MEETING_POS[2] : room.z;

  if (currentFloor !== targetFloor) {
    const wp = currentFloor === 0 ? SCHOOL_STAIR_BASE : SCHOOL_STAIR_TOP;
    const dist = Math.hypot(wp.x - params.playerX, wp.z - params.playerZ);
    return {
      waypointX: wp.x,
      waypointY: currentFloor * SCHOOL_UPPER_FLOOR_Y,
      waypointZ: wp.z,
      targetFloor,
      currentFloor,
      floorChange: targetFloor > currentFloor ? "up" : "down",
      instruction:
        targetFloor > currentFloor
          ? `Take the East Staircase UP to Floor ${targetFloor} (${room.name})`
          : `Take the East Staircase DOWN to Ground Floor (${room.name})`,
      distanceM: dist,
    };
  }

  return {
    waypointX: destX,
    waypointY: targetFloor * SCHOOL_UPPER_FLOOR_Y,
    waypointZ: destZ,
    targetFloor,
    currentFloor,
    floorChange: null,
    instruction: `Go to ${room.name}`,
    distanceM: Math.hypot(destX - params.playerX, destZ - params.playerZ),
  };
}

const MALL_ESC_1_BASE = { x: 13.9, z: 5.4 }; // GF -> 1F
const MALL_ESC_1_TOP = { x: 13.9, z: -2.6 }; // 1F -> GF
const MALL_ESC_2_BASE = { x: -13.9, z: -2.6 }; // 1F -> 2F
const MALL_ESC_2_TOP = { x: -13.9, z: 5.4 }; // 2F -> 1F

export function resolveMallGuidance(params: {
  playerX: number;
  playerY: number;
  playerZ: number;
  targetShopId: string;
}): IndoorGuidanceResult | null {
  const shop = TNAGAR_MALL_SHOPS.find((s) => s.id === params.targetShopId);
  if (!shop) return null;

  const currentFloor =
    params.playerY >= MALL_FLOOR_HEIGHT * 1.55
      ? 2
      : params.playerY >= MALL_FLOOR_HEIGHT * 0.55
        ? 1
        : 0;
  const targetFloor = shop.floor;

  if (currentFloor !== targetFloor) {
    let wp = MALL_ESC_1_BASE;
    let label = "East Escalator UP to 1F";
    if (currentFloor === 0 && targetFloor > 0) {
      wp = MALL_ESC_1_BASE;
      label = "East Escalator UP to 1F";
    } else if (currentFloor === 1 && targetFloor === 2) {
      wp = MALL_ESC_2_BASE;
      label = "West Escalator UP to 2F Food Court";
    } else if (currentFloor === 2 && targetFloor < 2) {
      wp = MALL_ESC_2_TOP;
      label = "West Escalator DOWN to 1F";
    } else {
      wp = MALL_ESC_1_TOP;
      label = "East Escalator DOWN to Ground Floor";
    }
    return {
      waypointX: wp.x,
      waypointY: currentFloor * MALL_FLOOR_HEIGHT,
      waypointZ: wp.z,
      targetFloor,
      currentFloor,
      floorChange: targetFloor > currentFloor ? "up" : "down",
      instruction: `Take the ${label}`,
      distanceM: Math.hypot(wp.x - params.playerX, wp.z - params.playerZ),
    };
  }

  return {
    waypointX: shop.x,
    waypointY: targetFloor * MALL_FLOOR_HEIGHT,
    waypointZ: shop.z,
    targetFloor,
    currentFloor,
    floorChange: null,
    instruction: `Head to ${shop.name}`,
    distanceM: Math.hypot(shop.x - params.playerX, shop.z - params.playerZ),
  };
}

// ============================================================================
// 2. MOBILE JOYSTICK DEAD-ZONE & NORMALIZATION
// ============================================================================

export function applyJoystickDeadzone(
  rawX: number,
  rawY: number,
  deadzone = 0.14
): { x: number; z: number; magnitude: number } {
  const mag = Math.hypot(rawX, rawY);
  if (mag <= deadzone || !Number.isFinite(mag)) {
    return { x: 0, z: 0, magnitude: 0 };
  }
  const clamped = Math.min(1, mag);
  const scaled = (clamped - deadzone) / (1 - deadzone);
  return {
    x: (rawX / mag) * scaled,
    z: (rawY / mag) * scaled,
    magnitude: scaled,
  };
}

// ============================================================================
// 3. CAPABILITY-AWARE QUALITY PROFILE DETECTION
// ============================================================================

export function detectQualityProfile(params: {
  viewportWidth: number;
  hardwareConcurrency?: number;
  deviceMemoryGb?: number;
}): EffectQuality {
  const cores = params.hardwareConcurrency ?? 4;
  const mem = params.deviceMemoryGb ?? 4;
  if (mem <= 2 || cores <= 2 || params.viewportWidth < 480) return "low";
  if (mem <= 4 || cores <= 4 || params.viewportWidth < 900) return "medium";
  return "high";
}

// ============================================================================
// 4. PERSISTENT THIRD-PERSON CAMERA PREFERENCES
// ============================================================================

export const CAMERA_PREFS_STORAGE_KEY = "moonpaati_camera_prefs_v1";

export interface CameraPrefs {
  sensitivity: number; // 0.4..2.0
  distance: number; // 6.0..14.0
  invertY: boolean;
}

export const DEFAULT_CAMERA_PREFS: CameraPrefs = {
  sensitivity: 1.0,
  distance: 9.2,
  invertY: false,
};

export function migrateCameraPrefs(raw: unknown): CameraPrefs {
  if (!raw || typeof raw !== "object") return { ...DEFAULT_CAMERA_PREFS };
  const o = raw as Partial<CameraPrefs>;
  return {
    sensitivity:
      typeof o.sensitivity === "number" && Number.isFinite(o.sensitivity)
        ? Math.max(0.4, Math.min(2.0, o.sensitivity))
        : DEFAULT_CAMERA_PREFS.sensitivity,
    distance:
      typeof o.distance === "number" && Number.isFinite(o.distance)
        ? Math.max(6.0, Math.min(14.0, o.distance))
        : DEFAULT_CAMERA_PREFS.distance,
    invertY: Boolean(o.invertY),
  };
}
