/**
 * PHASE 13W — EARTH CRITICAL NAVIGATION ROUTES, CLEARANCE VALIDATOR
 * & VERIFIED 18-STEP OPENING GAMEPLAY SEQUENCE
 */

import { overlapsCollider, type SpatialColliderGrid } from "./earthCollision";

export interface NavWaypoint {
  id: string;
  label: string;
  x: number;
  z: number;
}

export interface CriticalRouteDef {
  id: string;
  name: string;
  waypoints: NavWaypoint[];
}

export const EARTH_CRITICAL_ROUTES: CriticalRouteDef[] = [
  {
    id: "home_to_school",
    name: "Rex's Adyar Home → Chennai City School (LOSH Meeting)",
    waypoints: [
      { id: "adyar_spawn", label: "Rex's Adyar Home Spawn", x: 16, z: 108 },
      { id: "anna_salai_south", label: "Anna Salai South Junction", x: 0, z: 72 },
      { id: "anna_salai_mid", label: "Anna Salai Central Avenue", x: 0, z: -34 },
      { id: "school_gate", label: "Chennai City School Entrance", x: -102, z: -34 },
    ],
  },
  {
    id: "school_to_mall",
    name: "City School → T. Nagar Shopping Complex",
    waypoints: [
      { id: "school_exit", label: "City School Exit", x: -102, z: -34 },
      { id: "anna_salai_cross", label: "Anna Salai Crossing", x: 0, z: -34 },
      { id: "tnagar_gate", label: "T. Nagar Mall Entrance", x: 138, z: -32 },
    ],
  },
  {
    id: "city_to_hq",
    name: "Chennai Hub → Wildarion Space HQ (Dr. Mitu & Gautham)",
    waypoints: [
      { id: "central_hub", label: "Anna Salai North (Roundabout Bypass)", x: 9, z: -120 },
      { id: "guindy_approach", label: "Guindy Research Corridor", x: 0, z: -260 },
      { id: "hq_plaza", label: "Wildarion Space HQ Plaza", x: 0, z: -312 },
    ],
  },
  {
    id: "hq_to_spaceport",
    name: "Wildarion Space HQ → Launch Complex",
    waypoints: [
      { id: "hq_north", label: "HQ North Gate", x: 0, z: -332 },
      { id: "launch_pad", label: "Wildarion Launch Pad", x: 0, z: -418 },
    ],
  },
];

export function computeRouteLengthMeters(route: CriticalRouteDef): number {
  let total = 0;
  for (let i = 1; i < route.waypoints.length; i++) {
    const a = route.waypoints[i - 1];
    const b = route.waypoints[i];
    total += Math.hypot(b.x - a.x, b.z - a.z);
  }
  return Number(total.toFixed(1));
}

export function validateRouteClearance(
  route: CriticalRouteDef,
  grid: SpatialColliderGrid,
  playerRadius = 0.55
): { clear: boolean; blockedWaypointIds: string[] } {
  const blocked: string[] = [];
  for (const wp of route.waypoints) {
    const hits = grid.queryNearby(wp.x, wp.z, playerRadius + 1);
    const solidHit = hits.some((c) => c.category === "solid" && overlapsCollider(wp.x, wp.z, playerRadius, c));
    if (solidHit) blocked.push(wp.id);
  }
  return { clear: blocked.length === 0, blockedWaypointIds: blocked };
}

export interface OpeningSequenceStage {
  order: number;
  id: string;
  title: string;
  route: string;
  canonCheck: string;
}

export const OPENING_SEQUENCE_STAGES: OpeningSequenceStage[] = [
  { order: 1, id: "intro", title: "Game Intro & Wildarion Identity", route: "/", canonCheck: "WILDARION TECHNOLOGIES" },
  { order: 2, id: "title", title: "MOON PAATI Title & Navigation", route: "/", canonCheck: "Hero CTA to /earth" },
  { order: 3, id: "loading", title: "Atlas Loading Screen with Progress", route: "/earth", canonCheck: "Unlocks Start Earth Story cleanly" },
  { order: 4, id: "rex_spawn", title: "Rex Spawns at Adyar Home", route: "/earth", canonCheck: "Rex is sole playable protagonist" },
  { order: 5, id: "controls", title: "Movement, Sprint, Jump & Camera Tutorial", route: "/earth", canonCheck: "1.0G Earth physics active" },
  { order: 6, id: "first_obj", title: "First Objective: Morning Routine & Chai", route: "/earth", canonCheck: "Beacon & compass active" },
  { order: 7, id: "school_route", title: "Route Discovery to City School", route: "/earth", canonCheck: "LOSH NOT at Rex's home" },
  { order: 8, id: "school_losh", title: "City School & First LOSH Appearance", route: "/earth", canonCheck: "LOSH first meets Rex at City School" },
  { order: 9, id: "mall_city", title: "T. Nagar Mall & Living Chennai Activities", route: "/earth", canonCheck: "3-floor mall & camera collision" },
  { order: 10, id: "hq_mitu", title: "Wildarion Space HQ & Dr. Mitu Briefing", route: "/earth", canonCheck: "Dr. Mitu is Rex's sister" },
  { order: 11, id: "hq_gautham", title: "Gautham PA Schedule & Inventory Setup", route: "/earth", canonCheck: "Gautham is PA to Dr. Mitu" },
  { order: 12, id: "expedition_36", title: "36 Indian Regions & 72 Resource Extractions", route: "/earth", canonCheck: "Exact 500-component manifest" },
  { order: 13, id: "hq_handover", title: "500-Component Handover to Dr. Mitu", route: "/earth", canonCheck: "collected = carried + deposited + consumed" },
  { order: 14, id: "assembly_7", title: "7-Stage Interactive Spacecraft Assembly", route: "/earth", canonCheck: "Robotic arm + welding pulse" },
  { order: 15, id: "launch_pad", title: "Launch Control & 20-Stage Countdown", route: "/campaign", canonCheck: "Wildarion Launch Complex" },
  { order: 16, id: "orbit_zero_g", title: "Earth Recedes & Space Zero-G Phase", route: "/orbit", canonCheck: "space_zero_g physics profile" },
  { order: 17, id: "moon_arrival", title: "Moon Landing & 1.62 m/s² Gravity", route: "/play", canonCheck: "moon physics profile" },
  { order: 18, id: "moon_loop", title: "Lunar Settlement, Paati's Kitchen & Exploration", route: "/play", canonCheck: "Anti-gravity drone & full save persistence" },
];
