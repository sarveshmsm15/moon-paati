/**
 * PHASE 13D — LIVING INTERIOR NPCs, 3D FURNITURE PROPS & DENSITY POOLING
 * Pure TypeScript, zero-DOM-dependency core shared by EarthWorldScene, UI, and Vitest.
 */

import { type EarthColliderDef } from "./earthCollision";
import { MALL_FLOOR_HEIGHT, SCHOOL_UPPER_FLOOR_Y } from "./phase13c";

export type DensityTier = "low" | "medium" | "high";

export type SchoolNpcRole = "student" | "teacher" | "librarian" | "reception" | "security";
export type MallNpcRole = "shopper" | "staff" | "security" | "foodcourt" | "reception" | "cleaner";

export type NpcActivityState = "idle" | "walk" | "turn" | "reading" | "desk";

export interface Waypoint2D {
  x: number;
  z: number;
}

export interface InteriorNpcDef {
  id: string;
  name: string;
  role: SchoolNpcRole | MallNpcRole;
  floor: number;
  modelPath: string;
  scale: number;
  speed: number; // m/s
  pauseSec: number;
  defaultActivity: NpcActivityState;
  minDensity: DensityTier;
  waypoints: Waypoint2D[];
  tint?: string;
}

export interface InteriorNpcRuntime {
  x: number;
  y: number;
  z: number;
  rotY: number;
  wpIndex: number;
  pauseTimer: number;
  state: NpcActivityState;
}

export function createNpcRuntime(def: InteriorNpcDef, floorHeight: number): InteriorNpcRuntime {
  const start = def.waypoints[0] ?? { x: 0, z: 0 };
  const next = def.waypoints[1] ?? start;
  const rotY = Math.atan2(next.x - start.x, next.z - start.z);
  return {
    x: start.x,
    y: def.floor * floorHeight,
    z: start.z,
    rotY,
    wpIndex: def.waypoints.length > 1 ? 1 : 0,
    pauseTimer: def.waypoints.length > 1 ? 0 : 999,
    state: def.waypoints.length > 1 ? "walk" : def.defaultActivity,
  };
}

export function stepInteriorNpc(
  def: InteriorNpcDef,
  rt: InteriorNpcRuntime,
  dt: number,
  floorHeight: number
): InteriorNpcRuntime {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  rt.y = def.floor * floorHeight;

  if (def.waypoints.length <= 1) {
    rt.state = def.defaultActivity;
    return rt;
  }

  if (rt.pauseTimer > 0) {
    rt.pauseTimer = Math.max(0, rt.pauseTimer - safeDt);
    rt.state = rt.pauseTimer < 0.45 ? "turn" : def.defaultActivity;
    return rt;
  }

  const target = def.waypoints[rt.wpIndex];
  const dx = target.x - rt.x;
  const dz = target.z - rt.z;
  const dist = Math.hypot(dx, dz);

  if (dist < 0.22) {
    rt.x = target.x;
    rt.z = target.z;
    rt.wpIndex = (rt.wpIndex + 1) % def.waypoints.length;
    rt.pauseTimer = def.pauseSec;
    rt.state = def.defaultActivity;
    return rt;
  }

  const step = Math.min(dist, def.speed * safeDt);
  rt.x += (dx / dist) * step;
  rt.z += (dz / dist) * step;

  const targetRot = Math.atan2(dx, dz);
  let diff = targetRot - rt.rotY;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  rt.rotY += diff * Math.min(1, safeDt * 6.5);
  rt.state = "walk";
  return rt;
}

const TIER_RANK: Record<DensityTier, number> = { low: 0, medium: 1, high: 2 };

export function filterNpcsByDensity(npcs: InteriorNpcDef[], tier: DensityTier): InteriorNpcDef[] {
  const maxRank = TIER_RANK[tier];
  return npcs.filter((n) => TIER_RANK[n.minDensity] <= maxRank);
}

// ============================================================================
// 1. CITY SCHOOL LIVING NPCs (Ground Floor + Upper Floor)
// Kept clear of LOSH's library meeting point (-14.2, 0, 1.2) by >= 2.5m
// ============================================================================

export const SCHOOL_NPCS: InteriorNpcDef[] = [
  // Ground floor
  {
    id: "sch_npc_sec",
    name: "Security Officer Raman",
    role: "security",
    floor: 0,
    modelPath: "/models/ec5_dr_scp.glb",
    scale: 1.0,
    speed: 0,
    pauseSec: 4,
    defaultActivity: "idle",
    minDensity: "low",
    waypoints: [{ x: -3.2, z: 8.6 }],
  },
  {
    id: "sch_npc_rec",
    name: "Ms. Kavitha (Reception)",
    role: "reception",
    floor: 0,
    modelPath: "/models/ec4_dr_elena.glb",
    scale: 1.0,
    speed: 0,
    pauseSec: 5,
    defaultActivity: "desk",
    minDensity: "low",
    waypoints: [{ x: -9.5, z: 7.4 }],
  },
  {
    id: "sch_npc_lib",
    name: "Mr. Subramanian (Librarian)",
    role: "librarian",
    floor: 0,
    modelPath: "/models/ec5_dr_mitu_sci.glb",
    scale: 1.0,
    speed: 0.9,
    pauseSec: 3.5,
    defaultActivity: "reading",
    minDensity: "low",
    waypoints: [
      { x: -16.2, z: -4.2 },
      { x: -16.2, z: -2.0 },
    ],
  },
  {
    id: "sch_npc_tch_1",
    name: "Mr. Karthik (Physics)",
    role: "teacher",
    floor: 0,
    modelPath: "/models/ec2_craftsman.glb",
    scale: 1.0,
    speed: 1.1,
    pauseSec: 3.2,
    defaultActivity: "desk",
    minDensity: "low",
    waypoints: [
      { x: -11.2, z: -8.0 },
      { x: -7.8, z: -8.0 },
    ],
  },
  {
    id: "sch_npc_stu_1",
    name: "Ananya (10-A)",
    role: "student",
    floor: 0,
    modelPath: "/models/ec4_jane_walk.glb",
    scale: 0.95,
    speed: 1.5,
    pauseSec: 2.0,
    defaultActivity: "walk",
    minDensity: "low",
    waypoints: [
      { x: -6.0, z: 1.2 },
      { x: 6.5, z: 1.2 },
      { x: 6.5, z: -1.1 },
      { x: -6.0, z: -1.1 },
    ],
  },
  {
    id: "sch_npc_stu_2",
    name: "Dev (10-B)",
    role: "student",
    floor: 0,
    modelPath: "/models/ec3_chibi_walk.glb",
    scale: 0.92,
    speed: 1.4,
    pauseSec: 2.4,
    defaultActivity: "idle",
    minDensity: "medium",
    waypoints: [
      { x: -2.2, z: -5.4 },
      { x: 2.2, z: -5.4 },
    ],
  },
  {
    id: "sch_npc_stu_3",
    name: "Priya (10-B)",
    role: "student",
    floor: 0,
    modelPath: "/models/ec2_city_girl_3.glb",
    scale: 0.96,
    speed: 1.25,
    pauseSec: 3.0,
    defaultActivity: "reading",
    minDensity: "medium",
    waypoints: [
      { x: 8.2, z: 6.4 },
      { x: 11.0, z: 6.4 },
    ],
  },
  // Upper floor (y = SCHOOL_UPPER_FLOOR_Y)
  {
    id: "sch_npc_tch_2",
    name: "Dr. Meena (Computer Lab)",
    role: "teacher",
    floor: 1,
    modelPath: "/models/ec4_dr_mitu.glb",
    scale: 1.0,
    speed: 1.0,
    pauseSec: 3.0,
    defaultActivity: "desk",
    minDensity: "low",
    waypoints: [
      { x: -11.0, z: -6.8 },
      { x: -8.0, z: -6.8 },
    ],
  },
  {
    id: "sch_npc_stu_4",
    name: "Vikram (11-A)",
    role: "student",
    floor: 1,
    modelPath: "/models/ec_kaelen_boy.glb",
    scale: 0.95,
    speed: 1.5,
    pauseSec: 2.2,
    defaultActivity: "walk",
    minDensity: "medium",
    waypoints: [
      { x: -5.0, z: 0.8 },
      { x: 8.0, z: 0.8 },
    ],
  },
  {
    id: "sch_npc_stu_5",
    name: "Meera & Aarav (Robotics Club)",
    role: "student",
    floor: 1,
    modelPath: "/models/ec3_couple_walk.glb",
    scale: 0.95,
    speed: 1.15,
    pauseSec: 2.8,
    defaultActivity: "idle",
    minDensity: "high",
    waypoints: [
      { x: -3.5, z: 7.4 },
      { x: 3.5, z: 7.4 },
    ],
  },
];

// ============================================================================
// 2. T. NAGAR MALL LIVING NPCs (Ground, 1F, 2F Food Court)
// ============================================================================

export const MALL_NPCS: InteriorNpcDef[] = [
  // Ground floor (y = 0)
  {
    id: "ml_npc_info",
    name: "Information Desk Host",
    role: "reception",
    floor: 0,
    modelPath: "/models/ec4_dr_elena.glb",
    scale: 1.0,
    speed: 0,
    pauseSec: 5,
    defaultActivity: "desk",
    minDensity: "low",
    waypoints: [{ x: 0, z: 3.5 }],
  },
  {
    id: "ml_npc_sec",
    name: "Mall Security Officer",
    role: "security",
    floor: 0,
    modelPath: "/models/ec5_dr_scp.glb",
    scale: 1.0,
    speed: 1.1,
    pauseSec: 2.5,
    defaultActivity: "idle",
    minDensity: "low",
    waypoints: [
      { x: -5.2, z: 7.8 },
      { x: 5.2, z: 7.8 },
    ],
  },
  {
    id: "ml_npc_shp_1",
    name: "Silk Shopper",
    role: "shopper",
    floor: 0,
    modelPath: "/models/ec4_jane_walk.glb",
    scale: 0.96,
    speed: 1.4,
    pauseSec: 2.8,
    defaultActivity: "idle",
    minDensity: "low",
    waypoints: [
      { x: -7.5, z: -2.0 },
      { x: 7.5, z: -2.0 },
      { x: 7.5, z: 2.0 },
      { x: -7.5, z: 2.0 },
    ],
  },
  {
    id: "ml_npc_stf_1",
    name: "Electronics Advisor",
    role: "staff",
    floor: 0,
    modelPath: "/models/ec2_craftsman.glb",
    scale: 1.0,
    speed: 0,
    pauseSec: 4,
    defaultActivity: "desk",
    minDensity: "medium",
    waypoints: [{ x: 8.6, z: -3.2 }],
  },
  {
    id: "ml_npc_shp_2",
    name: "Weekend Shoppers",
    role: "shopper",
    floor: 0,
    modelPath: "/models/ec3_couple_walk.glb",
    scale: 0.95,
    speed: 1.1,
    pauseSec: 3.0,
    defaultActivity: "walk",
    minDensity: "high",
    waypoints: [
      { x: -6.5, z: 4.5 },
      { x: -6.5, z: -1.5 },
      { x: 4.0, z: -1.5 },
    ],
  },
  // First floor (y = MALL_FLOOR_HEIGHT)
  {
    id: "ml_npc_shp_3",
    name: "Apparel Browser",
    role: "shopper",
    floor: 1,
    modelPath: "/models/ec2_city_girl_3.glb",
    scale: 0.96,
    speed: 1.35,
    pauseSec: 2.6,
    defaultActivity: "idle",
    minDensity: "low",
    waypoints: [
      { x: -8.0, z: -1.2 },
      { x: 8.0, z: -1.2 },
    ],
  },
  {
    id: "ml_npc_stf_2",
    name: "Orbit Arcade Host",
    role: "staff",
    floor: 1,
    modelPath: "/models/ec_kaelen_boy.glb",
    scale: 0.96,
    speed: 0.9,
    pauseSec: 3.5,
    defaultActivity: "idle",
    minDensity: "medium",
    waypoints: [
      { x: 7.5, z: -2.8 },
      { x: 10.5, z: -2.8 },
    ],
  },
  {
    id: "ml_npc_cln_1",
    name: "Floor Attendant",
    role: "cleaner",
    floor: 1,
    modelPath: "/models/ec3_chibi_walk.glb",
    scale: 0.95,
    speed: 1.0,
    pauseSec: 2.0,
    defaultActivity: "walk",
    minDensity: "high",
    waypoints: [
      { x: -6.0, z: 4.2 },
      { x: 6.0, z: 4.2 },
    ],
  },
  // Second floor — Food Court (y = MALL_FLOOR_HEIGHT * 2)
  {
    id: "ml_npc_fc_1",
    name: "Food Court Diner",
    role: "foodcourt",
    floor: 2,
    modelPath: "/models/ec4_jane_walk.glb",
    scale: 0.96,
    speed: 1.25,
    pauseSec: 3.2,
    defaultActivity: "idle",
    minDensity: "low",
    waypoints: [
      { x: -6.0, z: 1.8 },
      { x: 6.0, z: 1.8 },
    ],
  },
  {
    id: "ml_npc_fc_2",
    name: "Filter Coffee Regular",
    role: "foodcourt",
    floor: 2,
    modelPath: "/models/ec5_dr_mitu_sci.glb",
    scale: 1.0,
    speed: 0,
    pauseSec: 5,
    defaultActivity: "reading",
    minDensity: "medium",
    waypoints: [{ x: 6.8, z: 2.2 }],
  },
  {
    id: "ml_npc_fc_3",
    name: "Family at Food Court",
    role: "foodcourt",
    floor: 2,
    modelPath: "/models/ec3_couple_walk.glb",
    scale: 0.95,
    speed: 1.05,
    pauseSec: 3.5,
    defaultActivity: "idle",
    minDensity: "high",
    waypoints: [
      { x: -3.0, z: 4.8 },
      { x: 3.0, z: 4.8 },
    ],
  },
];

// ============================================================================
// 3. REUSABLE 3D FURNITURE & PROPS (School + T. Nagar Mall)
// Reuses existing lightweight local CC0/licensed GLBs in apps/web/public/models/
// ============================================================================

export interface InteriorPropDef {
  id: string;
  modelPath: string;
  floor: number;
  x: number;
  z: number;
  rotY?: number;
  scale?: number;
  yOffset?: number;
  solid?: { halfW: number; halfD: number; height: number };
}

export const SCHOOL_FURNITURE_PROPS: InteriorPropDef[] = [
  // Classroom 1 (10-A) student chairs & computer corner
  { id: "sf_c1_ch1", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: -11.2, z: -5.8, rotY: Math.PI, scale: 1.0 },
  { id: "sf_c1_ch2", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: -9.5, z: -5.8, rotY: Math.PI, scale: 1.0 },
  { id: "sf_c1_ch3", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: -7.8, z: -5.8, rotY: Math.PI, scale: 1.0 },
  // Classroom 2 (10-B) student chairs
  { id: "sf_c2_ch1", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: -1.7, z: -5.8, rotY: Math.PI, scale: 1.0 },
  { id: "sf_c2_ch2", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: 0.0, z: -5.8, rotY: Math.PI, scale: 1.0 },
  { id: "sf_c2_ch3", modelPath: "/models/ks_desk_chair.glb", floor: 0, x: 1.7, z: -5.8, rotY: Math.PI, scale: 1.0 },
  // Reception & Principal desk chairs
  { id: "sf_rec_pc", modelPath: "/models/ks_desk_computer.glb", floor: 0, x: -9.5, z: 6.2, rotY: 0, scale: 1.0, solid: { halfW: 0.8, halfD: 0.5, height: 0.9 } },
  { id: "sf_prn_ch", modelPath: "/models/ks_desk_chairarms.glb", floor: 0, x: 9.5, z: 6.4, rotY: Math.PI, scale: 1.0 },
  // Lobby benches & planters
  { id: "sf_lob_b1", modelPath: "/models/ec_bench.glb", floor: 0, x: -3.2, z: 5.0, rotY: Math.PI * 0.5, scale: 0.85 },
  { id: "sf_lob_b2", modelPath: "/models/ec_bench.glb", floor: 0, x: 3.2, z: 5.0, rotY: -Math.PI * 0.5, scale: 0.85 },
  // Upper Floor Computer Lab workstations
  { id: "sf_cl_1", modelPath: "/models/ks_desk_computer.glb", floor: 1, x: -11.4, z: -8.2, rotY: 0, scale: 1.0 },
  { id: "sf_cl_2", modelPath: "/models/ks_desk_computerscreen.glb", floor: 1, x: -9.5, z: -8.2, rotY: 0, scale: 1.0 },
  { id: "sf_cl_3", modelPath: "/models/ks_desk_computer.glb", floor: 1, x: -7.6, z: -8.2, rotY: 0, scale: 1.0 },
  { id: "sf_cl_s1", modelPath: "/models/ks_desk_chairstool.glb", floor: 1, x: -11.4, z: -7.3, rotY: Math.PI, scale: 1.0 },
  { id: "sf_cl_s2", modelPath: "/models/ks_desk_chairstool.glb", floor: 1, x: -9.5, z: -7.3, rotY: Math.PI, scale: 1.0 },
  { id: "sf_cl_s3", modelPath: "/models/ks_desk_chairstool.glb", floor: 1, x: -7.6, z: -7.3, rotY: Math.PI, scale: 1.0 },
  // Science Lab & Activity Hall benches
  { id: "sf_sl_1", modelPath: "/models/ks_desk_computercorner.glb", floor: 1, x: 0, z: -8.2, rotY: 0, scale: 1.0 },
  { id: "sf_act_b1", modelPath: "/models/ec_bench.glb", floor: 1, x: -5.5, z: 8.6, rotY: Math.PI, scale: 0.9 },
  { id: "sf_act_b2", modelPath: "/models/ec_bench.glb", floor: 1, x: 5.5, z: 8.6, rotY: Math.PI, scale: 0.9 },
];

export const MALL_FURNITURE_PROPS: InteriorPropDef[] = [
  // Ground floor benches & planters
  { id: "mf_gf_b1", modelPath: "/models/ec_bench.glb", floor: 0, x: -4.2, z: 1.8, rotY: 0, scale: 0.9, solid: { halfW: 0.9, halfD: 0.45, height: 0.7 } },
  { id: "mf_gf_b2", modelPath: "/models/ec_bench.glb", floor: 0, x: 4.2, z: 1.8, rotY: 0, scale: 0.9, solid: { halfW: 0.9, halfD: 0.45, height: 0.7 } },
  { id: "mf_gf_fl1", modelPath: "/models/ec3_flower_bed.glb", floor: 0, x: -6.5, z: 6.4, rotY: 0, scale: 0.7 },
  { id: "mf_gf_fl2", modelPath: "/models/ec3_flower_bed.glb", floor: 0, x: 6.5, z: 6.4, rotY: 0, scale: 0.7 },
  // Ground floor info desk computer & storage crates
  { id: "mf_gf_pc", modelPath: "/models/ks_desk_computer.glb", floor: 0, x: 0, z: 4.5, rotY: 0, scale: 0.95 },
  { id: "mf_gf_bx1", modelPath: "/models/kv_box_large.glb", floor: 0, x: -12.8, z: -6.8, rotY: 0.3, scale: 1.1 },
  { id: "mf_gf_bx2", modelPath: "/models/kv_box.glb", floor: 0, x: 12.8, z: -6.8, rotY: -0.2, scale: 1.0 },
  // First floor benches & arcade terminals
  { id: "mf_1f_b1", modelPath: "/models/ec_bench.glb", floor: 1, x: -4.0, z: 2.0, rotY: 0, scale: 0.9 },
  { id: "mf_1f_b2", modelPath: "/models/ec_bench.glb", floor: 1, x: 4.0, z: 2.0, rotY: 0, scale: 0.9 },
  { id: "mf_1f_arc1", modelPath: "/models/ks_desk_computerscreen.glb", floor: 1, x: 8.0, z: -3.2, rotY: 0, scale: 1.1 },
  { id: "mf_1f_arc2", modelPath: "/models/ks_desk_computerscreen.glb", floor: 1, x: 10.0, z: -3.2, rotY: 0, scale: 1.1 },
  // Second floor Food Court cafe tables & filter coffee cups
  { id: "mf_2f_t1", modelPath: "/models/ec4_cafe_table.glb", floor: 2, x: -6.8, z: 1.4, rotY: 0, scale: 0.85, solid: { halfW: 0.85, halfD: 0.85, height: 0.9 } },
  { id: "mf_2f_t2", modelPath: "/models/ec4_cafe_table.glb", floor: 2, x: -2.0, z: 1.4, rotY: 0.5, scale: 0.85, solid: { halfW: 0.85, halfD: 0.85, height: 0.9 } },
  { id: "mf_2f_t3", modelPath: "/models/ec4_cafe_table.glb", floor: 2, x: 2.8, z: 1.4, rotY: -0.3, scale: 0.85, solid: { halfW: 0.85, halfD: 0.85, height: 0.9 } },
  { id: "mf_2f_t4", modelPath: "/models/ec4_cafe_table.glb", floor: 2, x: 7.4, z: 1.4, rotY: 0.2, scale: 0.85, solid: { halfW: 0.85, halfD: 0.85, height: 0.9 } },
  { id: "mf_2f_c1", modelPath: "/models/kf2_cup_coffee.glb", floor: 2, x: 7.4, z: 1.4, yOffset: 0.78, scale: 1.3 },
  { id: "mf_2f_c2", modelPath: "/models/kf2_cup_tea.glb", floor: 2, x: -6.8, z: 1.4, yOffset: 0.78, scale: 1.3 },
];

export function buildInteriorPropColliders(
  props: InteriorPropDef[],
  districtId: string,
  floorFilter?: number
): EarthColliderDef[] {
  const out: EarthColliderDef[] = [];
  for (const p of props) {
    if (!p.solid) continue;
    if (floorFilter !== undefined && p.floor !== floorFilter) continue;
    out.push({
      id: p.id,
      districtId,
      category: "solid",
      shape: "aabb",
      minX: p.x - p.solid.halfW,
      maxX: p.x + p.solid.halfW,
      minZ: p.z - p.solid.halfD,
      maxZ: p.z + p.solid.halfD,
      height: p.solid.height,
    });
  }
  return out;
}

export const PHASE13D_FLOOR_HEIGHTS = {
  school: SCHOOL_UPPER_FLOOR_Y,
  mall: MALL_FLOOR_HEIGHT,
} as const;
