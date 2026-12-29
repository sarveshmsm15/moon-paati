/**
 * PHASE 13C — CITY SCHOOL, T. NAGAR MALL, LIVING TRAFFIC SIGNALS & INDIA MAP BORDERS
 * Pure TypeScript, zero-DOM-dependency core shared by EarthWorldScene, UI, and Vitest.
 */

import { type EarthColliderDef } from "./earthCollision";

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
// 4. INDIA STATE & UT SIMPLIFIED CARTOGRAPHIC SVG PATHS (ALL 36 REGION IDS)
// Note: Generalized visualization polygons aligned with INDIA_REGIONS_36 (0..100).
// Not survey-grade legal boundaries; see docs/PHASE_13C_GEOGRAPHIC_ATTRIBUTION.md.
// ============================================================================

export const INDIA_STATE_BORDER_PATHS: Record<string, string> = {
  jk: "M 28 7 L 37 6 L 39 14 L 35 18 L 29 15 Z",
  la: "M 37 4 L 46 6 L 45 15 L 39 14 Z",
  hp: "M 35 15 L 42 15 L 43 21 L 36 22 Z",
  pb: "M 29 18 L 36 18 L 36 24 L 29 24 Z",
  ch: "M 35 21 L 37 21 L 37 23 L 35 23 Z",
  uk: "M 40 19 L 47 21 L 46 27 L 39 25 Z",
  hr: "M 32 23 L 38 23 L 39 30 L 32 29 Z",
  dl: "M 37 27 L 39 27 L 39 29 L 37 29 Z",
  rj: "M 18 28 L 33 27 L 34 40 L 24 44 L 17 37 Z",
  up: "M 38 27 L 55 31 L 57 40 L 42 40 L 39 32 Z",
  br: "M 55 33 L 66 34 L 66 42 L 55 41 Z",
  sk: "M 68 29 L 72 29 L 72 33 L 68 33 Z",
  ar: "M 82 23 L 94 24 L 93 31 L 83 30 Z",
  as: "M 75 32 L 87 30 L 87 37 L 75 37 Z",
  nl: "M 86 33 L 91 33 L 91 38 L 86 38 Z",
  mn: "M 85 38 L 90 38 L 90 43 L 85 43 Z",
  mz: "M 82 43 L 87 43 L 86 50 L 82 49 Z",
  tr: "M 78 42 L 82 42 L 82 47 L 78 47 Z",
  ml: "M 75 36 L 82 36 L 82 40 L 75 40 Z",
  wb: "M 64 38 L 71 35 L 71 50 L 64 49 Z",
  jh: "M 57 40 L 65 40 L 64 48 L 56 47 Z",
  od: "M 55 49 L 65 49 L 64 60 L 54 59 Z",
  cg: "M 49 45 L 57 45 L 56 59 L 49 58 Z",
  mp: "M 32 39 L 50 40 L 50 51 L 32 50 Z",
  gj: "M 14 41 L 28 41 L 29 53 L 21 55 L 15 48 Z",
  dn: "M 22 54 L 26 54 L 26 57 L 22 57 Z",
  mh: "M 24 52 L 45 52 L 44 65 L 27 66 L 23 58 Z",
  ga: "M 26 67 L 30 67 L 30 71 L 26 71 Z",
  tg: "M 41 59 L 51 59 L 50 67 L 40 67 Z",
  ap: "M 41 66 L 56 61 L 52 76 L 44 76 Z",
  ka: "M 29 66 L 42 66 L 43 79 L 33 80 Z",
  kl: "M 33 79 L 39 79 L 39 91 L 34 90 Z",
  tn: "M 39 76 L 48 76 L 46 89 L 39 92 Z",
  py: "M 45 81 L 47 81 L 47 83 L 45 83 Z",
  ld: "M 22 83 L 26 83 L 26 87 L 22 87 Z",
  an: "M 82 77 L 86 77 L 86 88 L 82 88 Z",
};
