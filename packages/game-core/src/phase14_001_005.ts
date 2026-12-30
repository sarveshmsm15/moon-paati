/**
 * PHASE 14 — BATCH 1 (PHASES 001–005): FUTURISTIC CHENNAI TRANSIT & CITY SYSTEMS
 * - Phase 001: Futuristic Chennai City (5 distinct districts: residential, commercial, industrial, research, entertainment)
 * - Phase 002: Intelligent Traffic Simulation telemetry
 * - Phase 003: Autonomous Electric Taxis (hail, destination selection, live ride, zero-emission fare)
 * - Phase 004: Futuristic City Buses (route telemetry & next-stop ETA)
 * - Phase 005: Futuristic Metro System (4 elevated stations, animated train schedule, boarding & fast-travel)
 */

import {
  CHENNAI_TRAFFIC_INTERSECTIONS,
  getTrafficSignalState,
} from "./phase13c";
import {
  ANNA_SALAI_BUS_STOPS,
  getTrafficDensityMultiplier,
  type BusRouteState,
} from "./phase13e";

// ============================================================================
// PHASE 001 — FUTURISTIC CHENNAI CITY DISTRICTS
// ============================================================================

export type ChennaiZoneCategory =
  | "residential"
  | "commercial"
  | "industrial"
  | "research"
  | "entertainment";

export interface FuturisticChennaiDistrict {
  id: string;
  name: string;
  category: ChennaiZoneCategory;
  center: [number, number, number];
  radiusM: number;
  accentHex: string;
  description: string;
}

export const FUTURISTIC_CHENNAI_DISTRICTS: FuturisticChennaiDistrict[] = [
  {
    id: "dist_adyar_res",
    name: "Adyar Smart Residential",
    category: "residential",
    center: [16, 0, 108],
    radiusM: 75,
    accentHex: "#22C55E",
    description: "Solar-roofed eco-homes, Rex's residence, and tree-lined EV avenues.",
  },
  {
    id: "dist_tnagar_com",
    name: "T. Nagar Holo-Commercial",
    category: "commercial",
    center: [120, 0, -180],
    radiusM: 85,
    accentHex: "#F59E0B",
    description: "Skybridge bazaars, T. Nagar Mall, and autonomous delivery hubs.",
  },
  {
    id: "dist_guindy_ind",
    name: "Guindy Clean-Tech Industrial",
    category: "industrial",
    center: [-140, 0, -180],
    radiusM: 85,
    accentHex: "#A855F7",
    description: "Automated fabrication bays, micro-grid substations, and cargo links.",
  },
  {
    id: "dist_wildarion_res",
    name: "Wildarion Space Research Park",
    category: "research",
    center: [0, 0, -320],
    radiusM: 95,
    accentHex: "#38BDF8",
    description: "Dr. Mitu's aerospace labs, Gautham's ops center, and spacecraft hangar.",
  },
  {
    id: "dist_marina_ent",
    name: "Marina Promenade & Entertainment",
    category: "entertainment",
    center: [170, 0, -20],
    radiusM: 90,
    accentHex: "#EC4899",
    description: "Coastal boardwalk, holographic amphitheater, and sea-breeze cafes.",
  },
];

export function resolveFuturisticDistrict(x: number, z: number): FuturisticChennaiDistrict {
  let best = FUTURISTIC_CHENNAI_DISTRICTS[0];
  let bestDist = Infinity;
  for (const d of FUTURISTIC_CHENNAI_DISTRICTS) {
    const dist = Math.hypot(x - d.center[0], z - d.center[2]);
    if (dist < bestDist) {
      bestDist = dist;
      best = d;
    }
  }
  return best;
}

// ============================================================================
// PHASE 002 — INTELLIGENT TRAFFIC SIMULATION TELEMETRY
// ============================================================================

export interface TrafficSimulationTelemetry {
  densityMultiplier: number;
  activeIntersections: number;
  greenSignalsNS: number;
  redSignalsNS: number;
  congestionLabel: "Light" | "Moderate" | "Peak";
}

export function getCityTrafficTelemetry(hour: number, elapsedSec: number): TrafficSimulationTelemetry {
  const densityMultiplier = getTrafficDensityMultiplier(hour);
  let greenNS = 0;
  let redNS = 0;
  for (const intr of CHENNAI_TRAFFIC_INTERSECTIONS) {
    const sig = getTrafficSignalState(intr, elapsedSec);
    if (sig.ns === "GREEN") greenNS += 1;
    else redNS += 1;
  }
  const congestionLabel =
    densityMultiplier >= 1.0 ? "Peak" : densityMultiplier >= 0.65 ? "Moderate" : "Light";
  return {
    densityMultiplier,
    activeIntersections: CHENNAI_TRAFFIC_INTERSECTIONS.length,
    greenSignalsNS: greenNS,
    redSignalsNS: redNS,
    congestionLabel,
  };
}

// ============================================================================
// PHASE 003 — AUTONOMOUS ELECTRIC TAXIS
// ============================================================================

export interface AutonomousTaxiDestination {
  id: string;
  name: string;
  district: string;
  pos: [number, number, number];
  fareInr: number;
}

export const AUTONOMOUS_TAXI_DESTINATIONS: AutonomousTaxiDestination[] = [
  { id: "taxi_home", name: "Rex's Adyar Home", district: "Adyar", pos: [16, 0, 108], fareInr: 40 },
  { id: "taxi_school", name: "Chennai City School", district: "Adyar North", pos: [-112, 0, -54], fareInr: 65 },
  { id: "taxi_mall", name: "T. Nagar Smart Mall", district: "T. Nagar", pos: [110, 0, -172], fareInr: 95 },
  { id: "taxi_guindy", name: "Guindy Clean-Tech Park", district: "Guindy", pos: [-130, 0, -172], fareInr: 110 },
  { id: "taxi_marina", name: "Marina Promenade", district: "Marina", pos: [168, 0, -24], fareInr: 85 },
  { id: "taxi_hq", name: "Wildarion Space HQ", district: "Research Park", pos: [0, 0, -296], fareInr: 140 },
];

export interface AutonomousTaxiState {
  status: "idle" | "en_route" | "arrived";
  vehicleId: string;
  posX: number;
  posZ: number;
  targetId: string | null;
  targetName: string | null;
  targetX: number;
  targetZ: number;
  fareInr: number;
  progressPct: number;
  startX: number;
  startZ: number;
}

export function createInitialAutonomousTaxi(): AutonomousTaxiState {
  return {
    status: "idle",
    vehicleId: "ev_taxi_01",
    posX: 16,
    posZ: 96,
    targetId: null,
    targetName: null,
    targetX: 16,
    targetZ: 96,
    fareInr: 0,
    progressPct: 0,
    startX: 16,
    startZ: 96,
  };
}

export function hailAutonomousTaxi(
  playerX: number,
  playerZ: number,
  destinationId: string
): { ok: boolean; state?: AutonomousTaxiState; error?: string } {
  const dest = AUTONOMOUS_TAXI_DESTINATIONS.find((d) => d.id === destinationId);
  if (!dest) return { ok: false, error: "Unknown taxi destination." };
  const dist = Math.hypot(dest.pos[0] - playerX, dest.pos[2] - playerZ);
  if (dist < 4) return { ok: false, error: "You are already at this destination." };
  return {
    ok: true,
    state: {
      status: "en_route",
      vehicleId: "ev_taxi_01",
      posX: playerX,
      posZ: playerZ,
      startX: playerX,
      startZ: playerZ,
      targetId: dest.id,
      targetName: dest.name,
      targetX: dest.pos[0],
      targetZ: dest.pos[2],
      fareInr: dest.fareInr,
      progressPct: 0,
    },
  };
}

export function stepAutonomousTaxi(
  taxi: AutonomousTaxiState,
  dtSec: number,
  speedMps = 36
): AutonomousTaxiState {
  if (taxi.status !== "en_route") return taxi;
  const safeDt = Math.max(0, Math.min(0.25, dtSec));
  const dx = taxi.targetX - taxi.posX;
  const dz = taxi.targetZ - taxi.posZ;
  const remaining = Math.hypot(dx, dz);
  const totalDist = Math.max(1, Math.hypot(taxi.targetX - taxi.startX, taxi.targetZ - taxi.startZ));
  if (remaining <= speedMps * safeDt + 0.5) {
    return {
      ...taxi,
      status: "arrived",
      posX: taxi.targetX,
      posZ: taxi.targetZ,
      progressPct: 100,
    };
  }
  const nx = taxi.posX + (dx / remaining) * speedMps * safeDt;
  const nz = taxi.posZ + (dz / remaining) * speedMps * safeDt;
  const newRemaining = Math.hypot(taxi.targetX - nx, taxi.targetZ - nz);
  const progressPct = Math.min(99, Math.max(1, Math.round(((totalDist - newRemaining) / totalDist) * 100)));
  return {
    ...taxi,
    posX: nx,
    posZ: nz,
    progressPct,
  };
}

// ============================================================================
// PHASE 004 — FUTURISTIC CITY BUS TELEMETRY
// ============================================================================

export function getCityBusScheduleSummary(bus: BusRouteState): {
  nextStopName: string;
  etaSeconds: number;
} {
  if (bus.currentStopName) {
    return { nextStopName: bus.currentStopName, etaSeconds: 0 };
  }
  let bestStop = ANNA_SALAI_BUS_STOPS[0];
  let bestDist = Infinity;
  for (const s of ANNA_SALAI_BUS_STOPS) {
    const ahead = bus.dir === -1 ? bus.z >= s.z : bus.z <= s.z;
    const d = ahead ? Math.abs(bus.z - s.z) : Math.abs(bus.z - s.z) + 220;
    if (d < bestDist) {
      bestDist = d;
      bestStop = s;
    }
  }
  const speed = Math.max(4, bus.speed || 9.2);
  return {
    nextStopName: bestStop.name,
    etaSeconds: Math.max(1, Math.round(bestDist / speed)),
  };
}

// ============================================================================
// PHASE 005 — FUTURISTIC CHENNAI METRO SYSTEM
// ============================================================================

export interface ChennaiMetroStation {
  id: string;
  code: string;
  name: string;
  pos: [number, number, number]; // ground platform entrance
  trackZ: number;
  lineColor: string;
}

export const CHENNAI_METRO_STATIONS: ChennaiMetroStation[] = [
  { id: "metro_adyar", code: "M1", name: "Adyar Metro Sky-Station", pos: [-26, 0, 72], trackZ: 72, lineColor: "#38BDF8" },
  { id: "metro_school", code: "M2", name: "City School Metro", pos: [-26, 0, -54], trackZ: -54, lineColor: "#38BDF8" },
  { id: "metro_tnagar", code: "M3", name: "T. Nagar Central Metro", pos: [-26, 0, -180], trackZ: -180, lineColor: "#38BDF8" },
  { id: "metro_hq", code: "M4", name: "Wildarion Spaceport Metro", pos: [-26, 0, -310], trackZ: -310, lineColor: "#22C55E" },
];

export interface ChennaiMetroTrainState {
  z: number;
  dir: 1 | -1;
  speed: number;
  dwellTimer: number;
  currentStationId: string | null;
  currentStationName: string | null;
}

export function createInitialChennaiMetroTrain(): ChennaiMetroTrainState {
  return {
    z: 72,
    dir: -1,
    speed: 22,
    dwellTimer: 0,
    currentStationId: null,
    currentStationName: null,
  };
}

export function stepChennaiMetroTrain(
  train: ChennaiMetroTrainState,
  dtSec: number,
  maxSpeed = 24
): ChennaiMetroTrainState {
  const safeDt = Math.max(0, Math.min(0.1, dtSec));
  if (train.dwellTimer > 0) {
    const nextDwell = Math.max(0, train.dwellTimer - safeDt);
    return {
      ...train,
      dwellTimer: nextDwell,
      speed: 0,
      currentStationId: nextDwell > 0 ? train.currentStationId : null,
      currentStationName: nextDwell > 0 ? train.currentStationName : null,
    };
  }

  let nextZ = train.z + train.dir * maxSpeed * safeDt;
  for (const st of CHENNAI_METRO_STATIONS) {
    const crossed =
      (train.dir === -1 && train.z > st.trackZ && nextZ <= st.trackZ) ||
      (train.dir === 1 && train.z < st.trackZ && nextZ >= st.trackZ);
    if (crossed) {
      return {
        z: st.trackZ,
        dir: st.trackZ <= -310 ? 1 : st.trackZ >= 72 ? -1 : train.dir,
        speed: 0,
        dwellTimer: 2.5,
        currentStationId: st.id,
        currentStationName: st.name,
      };
    }
  }

  let nextDir = train.dir;
  if (nextZ <= -318) {
    nextZ = -318;
    nextDir = 1;
  } else if (nextZ >= 80) {
    nextZ = 80;
    nextDir = -1;
  }

  return {
    z: nextZ,
    dir: nextDir,
    speed: maxSpeed,
    dwellTimer: 0,
    currentStationId: null,
    currentStationName: null,
  };
}
