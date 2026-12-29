/**
 * PHASE 13C — CITY SCHOOL, T. NAGAR MALL, LIVING TRAFFIC SIGNALS & INDIA MAP BORDERS
 * Pure TypeScript, zero-DOM-dependency core shared by EarthWorldScene, UI, and Vitest.
 */

import { type EarthColliderDef } from "./earthCollision";
import { INDIA_NE10M_BORDER_PATHS } from "./indiaBordersData";

// ============================================================================
// 1. INTELLIGENT INDIAN TRAFFIC SIGNAL STATE MACHINE
// ============================================================================

export type TrafficSignalPhase =
  | "NS_GREEN"
  | "NS_AMBER"
  | "ALL_RED_1"
  | "EW_GREEN"
  | "EW_AMBER"
  | "ALL_RED_2";

export type AxisLight = "GREEN" | "AMBER" | "RED";

export interface TrafficIntersectionDef {
  id: string;
  name: string;
  x: number;
  z: number;
  stopOffset: number; // distance from intersection center to stop line (m)
  cycleOffsetSec: number; // offsets each junction independently
  greenSec: number;
  amberSec: number;
  allRedSec: number;
}

export interface TrafficSignalSnapshot {
  phase: TrafficSignalPhase;
  ns: AxisLight;
  ew: AxisLight;
  pedSafeNS: boolean;
  pedSafeEW: boolean;
  timeRemainingSec: number;
}

export const CHENNAI_TRAFFIC_INTERSECTIONS: TrafficIntersectionDef[] = [
  { id: "int_adyar", name: "Anna Salai × South Ring Rd", x: 0, z: 75, stopOffset: 10.5, cycleOffsetSec: 0, greenSec: 12, amberSec: 3, allRedSec: 2 },
  { id: "int_school", name: "Anna Salai × School & T. Nagar Rd", x: 0, z: -60, stopOffset: 10.5, cycleOffsetSec: 9, greenSec: 12, amberSec: 3, allRedSec: 2 },
  { id: "int_mylapore", name: "Anna Salai × Hospital & Metro Ave", x: 0, z: -180, stopOffset: 10.5, cycleOffsetSec: 17, greenSec: 11, amberSec: 3, allRedSec: 2 },
  { id: "int_research", name: "Anna Salai × Research Expressway", x: 0, z: -320, stopOffset: 10.5, cycleOffsetSec: 5, greenSec: 10, amberSec: 3, allRedSec: 2 },
];

export function getTrafficSignalState(
  def: TrafficIntersectionDef,
  elapsedSec: number
): TrafficSignalSnapshot {
  const total = 2 * (def.greenSec + def.amberSec + def.allRedSec);
  const t = (((elapsedSec + def.cycleOffsetSec) % total) + total) % total;

  const g1 = def.greenSec;
  const a1 = g1 + def.amberSec;
  const r1 = a1 + def.allRedSec;
  const g2 = r1 + def.greenSec;
  const a2 = g2 + def.amberSec;

  if (t < g1) {
    return { phase: "NS_GREEN", ns: "GREEN", ew: "RED", pedSafeNS: false, pedSafeEW: true, timeRemainingSec: g1 - t };
  }
  if (t < a1) {
    return { phase: "NS_AMBER", ns: "AMBER", ew: "RED", pedSafeNS: false, pedSafeEW: false, timeRemainingSec: a1 - t };
  }
  if (t < r1) {
    return { phase: "ALL_RED_1", ns: "RED", ew: "RED", pedSafeNS: true, pedSafeEW: true, timeRemainingSec: r1 - t };
  }
  if (t < g2) {
    return { phase: "EW_GREEN", ns: "RED", ew: "GREEN", pedSafeNS: true, pedSafeEW: false, timeRemainingSec: g2 - t };
  }
  if (t < a2) {
    return { phase: "EW_AMBER", ns: "RED", ew: "AMBER", pedSafeNS: false, pedSafeEW: false, timeRemainingSec: a2 - t };
  }
  return { phase: "ALL_RED_2", ns: "RED", ew: "RED", pedSafeNS: true, pedSafeEW: true, timeRemainingSec: total - t };
}

export function hasConflictingGreen(snapshot: TrafficSignalSnapshot): boolean {
  return snapshot.ns === "GREEN" && snapshot.ew === "GREEN";
}

export interface TrafficVehicleState {
  pos: number; // position along lane axis (z for NS, x for EW)
  speed: number; // signed speed? Always >= 0 magnitude
  dir: 1 | -1; // +1 increasing, -1 decreasing
}

/**
 * Smoothly updates a lane vehicle against upcoming traffic signals & queue spacing.
 * Vehicles decelerate smoothly before the stop line on RED/AMBER, hold without crossing,
 * respect `aheadPos` queue headway, and accelerate smoothly on GREEN.
 */
export function computeTrafficVehicleStep(params: {
  vehicle: TrafficVehicleState;
  dt: number;
  maxSpeed: number;
  accel: number;
  decel: number;
  minBound: number;
  maxBound: number;
  axis: "ns" | "ew";
  intersections: TrafficIntersectionDef[];
  elapsedSec: number;
  aheadVehiclePos?: number | null;
  queueHeadway?: number;
}): { next: TrafficVehicleState; stoppedForSignal: boolean } {
  const {
    vehicle,
    dt,
    maxSpeed,
    accel,
    decel,
    minBound,
    maxBound,
    axis,
    intersections,
    elapsedSec,
    aheadVehiclePos = null,
    queueHeadway = 7.5,
  } = params;

  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  let targetStopDist = Infinity;
  let stoppedForSignal = false;

  // Check nearest upcoming signal stop line along travel direction
  for (const intr of intersections) {
    const center = axis === "ns" ? intr.z : intr.x;
    const stopLine = vehicle.dir === 1 ? center - intr.stopOffset : center + intr.stopOffset;
    const distToStop = (stopLine - vehicle.pos) * vehicle.dir;
    if (distToStop >= -0.5 && distToStop < 26) {
      const snap = getTrafficSignalState(intr, elapsedSec);
      const light = axis === "ns" ? snap.ns : snap.ew;
      if (light === "RED" || (light === "AMBER" && distToStop > 4.0)) {
        if (distToStop < targetStopDist) {
          targetStopDist = Math.max(0, distToStop);
          stoppedForSignal = distToStop <= 2.2 && vehicle.speed < 0.8;
        }
      }
    }
  }

  // Respect vehicle ahead in the same lane queue
  if (aheadVehiclePos !== null) {
    const distAhead = (aheadVehiclePos - vehicle.pos) * vehicle.dir - queueHeadway;
    if (distAhead >= -1 && distAhead < targetStopDist) {
      targetStopDist = Math.max(0, distAhead);
    }
  }

  // Smooth braking speed limit with comfortable 42% safety margin so vehicles brake early & stop cleanly
  let desiredSpeed = maxSpeed;
  if (Number.isFinite(targetStopDist)) {
    desiredSpeed = Math.min(maxSpeed, Math.sqrt(Math.max(0, 1.15 * decel * targetStopDist)));
    if (targetStopDist < 0.35) desiredSpeed = 0;
  }

  let nextSpeed = vehicle.speed;
  if (nextSpeed < desiredSpeed) {
    nextSpeed = Math.min(desiredSpeed, nextSpeed + accel * safeDt);
  } else if (nextSpeed > desiredSpeed) {
    nextSpeed = Math.max(desiredSpeed, nextSpeed - decel * safeDt);
  }

  let nextPos = vehicle.pos + vehicle.dir * nextSpeed * safeDt;
  // Prevent overshooting stop line on red
  if (Number.isFinite(targetStopDist) && targetStopDist < 0.5 && nextSpeed < 0.5) {
    nextPos = vehicle.pos;
    nextSpeed = 0;
    stoppedForSignal = true;
  }

  let nextDir = vehicle.dir;
  if (nextPos >= maxBound) {
    nextPos = minBound;
  } else if (nextPos <= minBound) {
    nextPos = maxBound;
  }

  return {
    next: { pos: nextPos, speed: nextSpeed, dir: nextDir },
    stoppedForSignal,
  };
}

// ============================================================================
// 2. MULTI-ROOM WALKABLE CITY SCHOOL (GROUND + UPPER FLOOR)
// ============================================================================

export interface SchoolStoryFlags {
  citySchoolVisited: boolean;
  loshFirstMeetingCompleted: boolean;
  schoolIntroductionCompleted: boolean;
}

export const INITIAL_SCHOOL_STORY_FLAGS: SchoolStoryFlags = {
  citySchoolVisited: false,
  loshFirstMeetingCompleted: false,
  schoolIntroductionCompleted: false,
};

export interface InteriorRoomDef {
  id: string;
  floor: number;
  name: string;
  x: number;
  z: number;
  w: number;
  d: number;
  color: string;
  interactPrompt?: string;
  activityText?: string;
}

export const SCHOOL_UPPER_FLOOR_Y = 3.6;

export const CITY_SCHOOL_ROOMS: InteriorRoomDef[] = [
  // Ground floor (y = 0)
  { id: "sch_lobby", floor: 0, name: "Main Entrance Lobby", x: 0, z: 7.5, w: 10, d: 6, color: "#e2e8f0" },
  { id: "sch_reception", floor: 0, name: "Reception Office", x: -9.5, z: 7.5, w: 7, d: 6, color: "#fef3c7", interactPrompt: "Read Visitor Register", activityText: "Checked into Chennai City School reception desk." },
  { id: "sch_principal", floor: 0, name: "Principal's Office", x: 9.5, z: 7.5, w: 7, d: 6, color: "#fde68a", interactPrompt: "View Honour Roll", activityText: "Wildarion Junior Science Scholarship winner board spotted!" },
  { id: "sch_corridor_g", floor: 0, name: "Main Corridor", x: 0, z: 0, w: 28, d: 5.5, color: "#cbd5e1" },
  { id: "sch_class_1", floor: 0, name: "Classroom 1 (10-A)", x: -9.5, z: -7.2, w: 8, d: 7, color: "#e0f2fe", interactPrompt: "Inspect Blackboard", activityText: "Today's lesson: Orbital Velocity & Newton's Laws." },
  { id: "sch_class_2", floor: 0, name: "Classroom 2 (10-B)", x: 0, z: -7.2, w: 8, d: 7, color: "#dcfce7", interactPrompt: "Check School Notice", activityText: "Science Fair Registration open — partner projects encouraged!" },
  { id: "sch_staff", floor: 0, name: "Staff Room", x: 9.5, z: -7.2, w: 8, d: 7, color: "#f1f5f9" },
  { id: "sch_library", floor: 0, name: "School Library", x: -16, z: 0, w: 6, d: 12, color: "#ffedd5", interactPrompt: "Read Space Atlas", activityText: "Discovered a rare book on ISRO & lunar South Pole craters!" },
  // Upper floor (y = 3.6m)
  { id: "sch_corridor_u", floor: 1, name: "Upper-Floor Corridor", x: 0, z: 0, w: 28, d: 5.5, color: "#cbd5e1" },
  { id: "sch_comp_lab", floor: 1, name: "Computer Laboratory", x: -9.5, z: -7.2, w: 8, d: 7, color: "#dbeafe", interactPrompt: "Run Orbit Sim", activityText: "Compiled a trajectory simulation on the lab terminal!" },
  { id: "sch_sci_lab", floor: 1, name: "Science Laboratory", x: 0, z: -7.2, w: 8, d: 7, color: "#d1fae5", interactPrompt: "Inspect Rocket Model", activityText: "Examined a miniature launch vehicle nozzle & telemetry probe." },
  { id: "sch_class_3", floor: 1, name: "Classroom 3 (11-A)", x: 9.5, z: -7.2, w: 8, d: 7, color: "#fef9c3" },
  { id: "sch_activity", floor: 1, name: "Indoor Activity Hall", x: 0, z: 7.5, w: 18, d: 6, color: "#fce7f3", interactPrompt: "View Trophy Case", activityText: "Inter-school Robotics & Astronomy shields displayed proudly." },
];

export const SCHOOL_LOSH_MEETING_POS: [number, number, number] = [-14.2, 0, 1.2];
export const SCHOOL_EXIT_POS: [number, number] = [0, 9.5];

export function getSchoolFloorY(x: number, z: number, currentY: number): number {
  // Staircase ramp on East side connecting x = 13..16, z = 4.5 (y=0) -> z = -3.5 (y=3.6)
  if (x >= 12.6 && x <= 16.4 && z >= -4.2 && z <= 5.2) {
    const t = Math.max(0, Math.min(1, (4.8 - z) / 8.0));
    return t * SCHOOL_UPPER_FLOOR_Y;
  }
  return currentY >= SCHOOL_UPPER_FLOOR_Y * 0.55 ? SCHOOL_UPPER_FLOOR_Y : 0;
}

export function buildSchoolColliders(): EarthColliderDef[] {
  const c: EarthColliderDef[] = [
    // Outer bounds (keep Rex inside school perimeter)
    { id: "sc_w", districtId: "sch_int", category: "solid", shape: "aabb", minX: -20, maxX: -19.1, minZ: -12, maxZ: 12, height: 8 },
    { id: "sc_e", districtId: "sch_int", category: "solid", shape: "aabb", minX: 16.5, maxX: 17.5, minZ: -12, maxZ: 12, height: 8 },
    { id: "sc_n", districtId: "sch_int", category: "solid", shape: "aabb", minX: -20, maxX: 17.5, minZ: -11.6, maxZ: -10.8, height: 8 },
    { id: "sc_s", districtId: "sch_int", category: "solid", shape: "aabb", minX: -20, maxX: 17.5, minZ: 10.6, maxZ: 11.4, height: 8 },
    // Classroom teacher desks & library shelf (leaving wide walkable doorways)
    { id: "sc_desk_1", districtId: "sch_int", category: "solid", shape: "aabb", minX: -10.8, maxX: -8.2, minZ: -9.8, maxZ: -8.8, height: 1.0 },
    { id: "sc_desk_2", districtId: "sch_int", category: "solid", shape: "aabb", minX: -1.3, maxX: 1.3, minZ: -9.8, maxZ: -8.8, height: 1.0 },
    { id: "sc_lib_shelf", districtId: "sch_int", category: "solid", shape: "aabb", minX: -18.8, maxX: -17.4, minZ: -4.5, maxZ: 4.5, height: 2.2 },
  ];
  return c;
}

// ============================================================================
// 3. MULTI-FLOOR WALKABLE T. NAGAR MALL (GROUND + 1ST + 2ND FLOOR FOOD COURT)
// ============================================================================

export const MALL_FLOOR_HEIGHT = 3.8;

export interface MallShopDef {
  id: string;
  floor: number; // 0, 1, 2
  name: string;
  category: string;
  x: number;
  z: number;
  color: string;
  description: string;
}

export const TNAGAR_MALL_SHOPS: MallShopDef[] = [
  // Ground floor (y = 0)
  { id: "m_silk", floor: 0, name: "Kanchipuram Silk & Looms", category: "Textiles", x: -10.5, z: -5.5, color: "#f59e0b", description: "Traditional South Indian handloom silks & festive wear." },
  { id: "m_elec", floor: 0, name: "Anna Electronics Hub", category: "Electronics", x: 10.5, z: -5.5, color: "#38bdf8", description: "Space-grade headphones, laptops & telescope kits." },
  { id: "m_acc", floor: 0, name: "Marina Watch & Accessories", category: "Accessories", x: -10.5, z: 4.5, color: "#a855f7", description: "Wristwatches, backpacks & travel essentials." },
  { id: "m_info", floor: 0, name: "Mall Information Desk", category: "Services", x: 0, z: 5.5, color: "#22c55e", description: "Floor directory & lost-and-found desk." },
  // First floor (y = 3.8m)
  { id: "m_fash", floor: 1, name: "Deccan Apparel Gallery", category: "Fashion", x: -10.5, z: -5.5, color: "#ec4899", description: "Modern casuals & everyday Chennai streetwear." },
  { id: "m_arc", floor: 1, name: "Orbit Arcade & Books", category: "Entertainment", x: 10.5, z: -5.5, color: "#06b6d4", description: "Retro arcade cabinets, science books & collectibles." },
  // Second floor (y = 7.6m)
  { id: "m_food", floor: 2, name: "Mylapore Food Court", category: "Food Court", x: -6, z: -5.5, color: "#f97316", description: "Crispy masala dosas, idlis, chaat & fresh juices." },
  { id: "m_coffee", floor: 2, name: "Filter Coffee Terrace", category: "Cafe", x: 7, z: -5.5, color: "#854d0e", description: "Steaming brass-dabara degree filter coffee & seating." },
];

export function getMallFloorY(x: number, z: number, currentY: number): number {
  // Escalator/Stair Ramp 1: East side (x = 12.2..15.4), z = 6 (y=0) -> z = -3 (y=3.8)
  if (x >= 12.2 && x <= 15.6 && z >= -3.6 && z <= 6.6 && currentY < MALL_FLOOR_HEIGHT * 1.45) {
    const t = Math.max(0, Math.min(1, (6.0 - z) / 9.0));
    return t * MALL_FLOOR_HEIGHT;
  }
  // Escalator/Stair Ramp 2: West side (x = -15.6..-12.2), z = -3 (y=3.8) -> z = 6 (y=7.6)
  if (x >= -15.6 && x <= -12.2 && z >= -3.6 && z <= 6.6 && currentY >= MALL_FLOOR_HEIGHT * 0.55) {
    const t = Math.max(0, Math.min(1, (z + 3.0) / 9.0));
    return MALL_FLOOR_HEIGHT + t * MALL_FLOOR_HEIGHT;
  }
  if (currentY >= MALL_FLOOR_HEIGHT * 1.55) return MALL_FLOOR_HEIGHT * 2;
  if (currentY >= MALL_FLOOR_HEIGHT * 0.55) return MALL_FLOOR_HEIGHT;
  return 0;
}

export function buildMallColliders(): EarthColliderDef[] {
  return [
    { id: "ml_w", districtId: "ml_int", category: "solid", shape: "aabb", minX: -16.8, maxX: -15.8, minZ: -11, maxZ: 11, height: 12 },
    { id: "ml_e", districtId: "ml_int", category: "solid", shape: "aabb", minX: 15.8, maxX: 16.8, minZ: -11, maxZ: 11, height: 12 },
    { id: "ml_n", districtId: "ml_int", category: "solid", shape: "aabb", minX: -16.8, maxX: 16.8, minZ: -10.8, maxZ: -10, height: 12 },
    { id: "ml_s", districtId: "ml_int", category: "solid", shape: "aabb", minX: -16.8, maxX: 16.8, minZ: 9.8, maxZ: 10.8, height: 12 },
    // Central fountain/info kiosk pillar on ground floor
    { id: "ml_kiosk", districtId: "ml_int", category: "solid", shape: "circle", minX: -2, maxX: 2, minZ: 3.5, maxZ: 7.5, centerX: 0, centerZ: 5.5, radius: 1.5, height: 1.4 },
  ];
}

// ============================================================================
// 4. INDIA STATE & UT VERIFIED NATURAL EARTH 10m ADMIN-1 SVG BORDER PATHS
// Source: Natural Earth (CC0 Public Domain), generated via scripts/geo/convert_natural_earth_india.mjs.
// Preserves all 36 INDIA_REGIONS_36 IDs. See docs/PHASE_13D_GEOGRAPHIC_ATTRIBUTION.md.
// ============================================================================

export const INDIA_STATE_BORDER_PATHS: Record<string, string> = INDIA_NE10M_BORDER_PATHS;
