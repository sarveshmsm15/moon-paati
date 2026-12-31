/**
 * PHASE 19 — LIVING OPEN WORLD & PLAYER EXPERIENCE
 * - State-based Living NPC AI & Time-Coupled Daily Routines (with obstacle, peer & Rex avoidance)
 * - Campaign-Aware Story Character Interactions (Rex <-> LOSH, Dr. Mitu, Gautham)
 * - Dynamic Optional World Events (Earth & Moon) & Persistent Living World Save State
 * - Preserves all Phases 13–18 systems, 500-component accounting, and story canon.
 */

import type { PedestrianLocationType } from "./phase13e";

// ============================================================================
// 1. LIVING NPC STATE MACHINE & DAILY ROUTINES
// ============================================================================

export type NpcBehaviorState =
  | "idle"
  | "walking"
  | "running"
  | "travelling"
  | "waiting"
  | "talking"
  | "interacting"
  | "sitting"
  | "standing"
  | "greeting"
  | "avoiding"
  | "returning";

export interface NpcRoutineSlot {
  hourStart: number;
  hourEnd: number;
  state: NpcBehaviorState;
  activityLabel: string;
  speedMultiplier: number;
  dwellSec: number;
}

export interface SimpleAabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface LivingNpcAgentInput {
  id: string;
  x: number;
  z: number;
  yaw: number;
  wpIndex: number;
  dwellTimer: number;
  stuckTimer: number;
  state: NpcBehaviorState;
  waypoints: ReadonlyArray<{ x: number; z: number }>;
  baseSpeed: number;
  locationType: PedestrianLocationType;
  hour: number;
  rainIntensity?: number;
  dt: number;
  elapsedSec: number;
  playerPos?: { x: number; z: number } | null;
  peerPositions?: ReadonlyArray<{ id: string; x: number; z: number }>;
  obstacles?: ReadonlyArray<SimpleAabbCollider>;
  stoppedForSignal?: boolean;
}

export interface LivingNpcAgentResult {
  x: number;
  z: number;
  yaw: number;
  wpIndex: number;
  dwellTimer: number;
  stuckTimer: number;
  state: NpcBehaviorState;
  speedNow: number;
  activityLabel: string;
  isMoving: boolean;
  isGreetingPlayer: boolean;
}

export function hashNpcId(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getNpcRoutineSlot(
  locationType: PedestrianLocationType,
  hour: number,
  idHash: number
): NpcRoutineSlot {
  const h = ((hour % 24) + 24) % 24;
  const variant = idHash % 3;

  if (locationType === "bus_stop") {
    if ((h >= 7 && h < 10.5) || (h >= 16.5 && h < 20.5)) {
      return {
        hourStart: 7,
        hourEnd: 20.5,
        state: variant === 0 ? "waiting" : variant === 1 ? "standing" : "talking",
        activityLabel: "Waiting for Chennai Bus",
        speedMultiplier: 1.0,
        dwellSec: 2.8 + variant * 0.9,
      };
    }
    return {
      hourStart: 0,
      hourEnd: 24,
      state: "idle",
      activityLabel: "Resting near Bus Shelter",
      speedMultiplier: 0.85,
      dwellSec: 3.4,
    };
  }

  if (locationType === "school") {
    if (h >= 7.5 && h < 9.5) {
      return {
        hourStart: 7.5,
        hourEnd: 9.5,
        state: variant === 0 ? "running" : "walking",
        activityLabel: "Heading to City School",
        speedMultiplier: 1.18,
        dwellSec: 1.1,
      };
    }
    if (h >= 9.5 && h < 16) {
      return {
        hourStart: 9.5,
        hourEnd: 16,
        state: variant === 0 ? "sitting" : variant === 1 ? "talking" : "interacting",
        activityLabel: "Campus Study & Courtyard Chat",
        speedMultiplier: 0.92,
        dwellSec: 2.6 + variant * 0.7,
      };
    }
    return {
      hourStart: 16,
      hourEnd: 24,
      state: "returning",
      activityLabel: "Heading Home from School",
      speedMultiplier: 0.95,
      dwellSec: 1.8,
    };
  }

  if (locationType === "mall") {
    if (h >= 10 && h < 21.5) {
      return {
        hourStart: 10,
        hourEnd: 21.5,
        state: variant === 0 ? "interacting" : variant === 1 ? "talking" : "sitting",
        activityLabel: "Browsing T. Nagar Bazaar & Cafes",
        speedMultiplier: 0.95,
        dwellSec: 2.4 + variant * 0.8,
      };
    }
    return {
      hourStart: 21.5,
      hourEnd: 10,
      state: "idle",
      activityLabel: "Evening Promenade Stroll",
      speedMultiplier: 0.8,
      dwellSec: 2.5,
    };
  }

  if (locationType === "residential") {
    if (h >= 6 && h < 9) {
      return {
        hourStart: 6,
        hourEnd: 9,
        state: "walking",
        activityLabel: "Morning Neighbourhood Walk",
        speedMultiplier: 1.0,
        dwellSec: 1.5,
      };
    }
    if (h >= 17 && h < 21) {
      return {
        hourStart: 17,
        hourEnd: 21,
        state: variant === 0 ? "talking" : "sitting",
        activityLabel: "Adyar Evening Socializing",
        speedMultiplier: 0.88,
        dwellSec: 2.8,
      };
    }
  }

  return {
    hourStart: 0,
    hourEnd: 24,
    state: variant === 2 ? "travelling" : "walking",
    activityLabel: "Exploring Chennai Streets",
    speedMultiplier: 1.0,
    dwellSec: 1.6 + variant * 0.5,
  };
}

function normalizeAngleDiff(target: number, current: number): number {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function resolveObstaclePush(
  x: number,
  z: number,
  obstacles: ReadonlyArray<SimpleAabbCollider> | undefined,
  radius = 0.55
): { x: number; z: number; collided: boolean } {
  if (!obstacles || obstacles.length === 0) return { x, z, collided: false };
  let nx = x;
  let nz = z;
  let collided = false;
  for (const box of obstacles) {
    const cx = Math.max(box.minX, Math.min(nx, box.maxX));
    const cz = Math.max(box.minZ, Math.min(nz, box.maxZ));
    const dx = nx - cx;
    const dz = nz - cz;
    const distSq = dx * dx + dz * dz;
    if (distSq < radius * radius) {
      collided = true;
      const dist = Math.sqrt(distSq);
      if (dist > 0.0001) {
        const push = radius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        nx += radius;
      }
    }
  }
  return { x: nx, z: nz, collided };
}

export function stepLivingNpcAgent(input: LivingNpcAgentInput): LivingNpcAgentResult {
  const dt = Math.max(0.001, Math.min(input.dt, 0.08));
  const idHash = hashNpcId(input.id);
  const slot = getNpcRoutineSlot(input.locationType, input.hour, idHash);

  if (input.waypoints.length < 2) {
    return {
      x: input.x,
      z: input.z,
      yaw: input.yaw,
      wpIndex: 0,
      dwellTimer: 0,
      stuckTimer: 0,
      state: "idle",
      speedNow: 0,
      activityLabel: slot.activityLabel,
      isMoving: false,
      isGreetingPlayer: false,
    };
  }

  // 1. Signal wait
  if (input.stoppedForSignal) {
    return {
      x: input.x,
      z: input.z,
      yaw: input.yaw,
      wpIndex: input.wpIndex % input.waypoints.length,
      dwellTimer: input.dwellTimer,
      stuckTimer: 0,
      state: "waiting",
      speedNow: 0,
      activityLabel: "Waiting at Pedestrian Crossing",
      isMoving: false,
      isGreetingPlayer: false,
    };
  }

  // 2. Player greeting
  if (input.playerPos) {
    const dxR = input.playerPos.x - input.x;
    const dzR = input.playerPos.z - input.z;
    const dR = Math.hypot(dxR, dzR);
    if (dR < 2.65) {
      const targetYaw = Math.atan2(dxR, dzR);
      const nextYaw = input.yaw + normalizeAngleDiff(targetYaw, input.yaw) * (1 - Math.exp(-8 * dt));
      return {
        x: input.x,
        z: input.z,
        yaw: nextYaw,
        wpIndex: input.wpIndex % input.waypoints.length,
        dwellTimer: input.dwellTimer,
        stuckTimer: 0,
        state: "greeting",
        speedNow: 0,
        activityLabel: "Greeting Rex",
        isMoving: false,
        isGreetingPlayer: true,
      };
    }
  }

  // 3. Routine dwell at waypoint (sitting / talking / interacting / waiting / idle)
  if (input.dwellTimer > 0) {
    const nextDwell = Math.max(0, input.dwellTimer - dt);
    const dwellState: NpcBehaviorState =
      slot.state === "walking" || slot.state === "running" || slot.state === "travelling"
        ? idHash % 2 === 0
          ? "standing"
          : "idle"
        : slot.state;
    return {
      x: input.x,
      z: input.z,
      yaw: input.yaw,
      wpIndex: input.wpIndex % input.waypoints.length,
      dwellTimer: nextDwell,
      stuckTimer: 0,
      state: dwellState,
      speedNow: 0,
      activityLabel: slot.activityLabel,
      isMoving: false,
      isGreetingPlayer: false,
    };
  }

  // 4. Move toward waypoint with peer + obstacle avoidance
  const wpIdx = input.wpIndex % input.waypoints.length;
  const target = input.waypoints[wpIdx];
  const dxT = target.x - input.x;
  const dzT = target.z - input.z;
  const distT = Math.hypot(dxT, dzT);

  if (distT < 0.35) {
    const nextWp = (wpIdx + 1) % input.waypoints.length;
    const phaseJitter = ((idHash % 10) / 10) * 0.8;
    return {
      x: input.x,
      z: input.z,
      yaw: input.yaw,
      wpIndex: nextWp,
      dwellTimer: slot.dwellSec + phaseJitter,
      stuckTimer: 0,
      state: slot.state,
      speedNow: 0,
      activityLabel: slot.activityLabel,
      isMoving: false,
      isGreetingPlayer: false,
    };
  }

  const rainFactor = (input.rainIntensity ?? 0) > 0.45 ? 1.15 : 1.0;
  const desiredSpeed = input.baseSpeed * slot.speedMultiplier * rainFactor;
  let dirX = dxT / distT;
  let dirZ = dzT / distT;
  let avoiding = false;

  // Peer NPC separation
  if (input.peerPositions) {
    for (const peer of input.peerPositions) {
      if (peer.id === input.id) continue;
      const px = input.x - peer.x;
      const pz = input.z - peer.z;
      const pd = Math.hypot(px, pz);
      if (pd > 0.001 && pd < 1.35) {
        const weight = (1.35 - pd) / 1.35;
        dirX += (px / pd) * weight * 1.4;
        dirZ += (pz / pd) * weight * 1.4;
        avoiding = true;
      }
    }
  }

  // Soft avoidance of Rex just outside greeting radius
  if (input.playerPos) {
    const rx = input.x - input.playerPos.x;
    const rz = input.z - input.playerPos.z;
    const rd = Math.hypot(rx, rz);
    if (rd >= 2.65 && rd < 3.4) {
      const weight = (3.4 - rd) / 0.75;
      dirX += (rx / rd) * weight * 0.8;
      dirZ += (rz / rd) * weight * 0.8;
      avoiding = true;
    }
  }

  const dirLen = Math.hypot(dirX, dirZ) || 1;
  dirX /= dirLen;
  dirZ /= dirLen;

  const step = Math.min(distT, desiredSpeed * dt);
  const rawX = input.x + dirX * step;
  const rawZ = input.z + dirZ * step;
  const resolved = resolveObstaclePush(rawX, rawZ, input.obstacles, 0.55);
  if (resolved.collided) avoiding = true;

  const movedDist = Math.hypot(resolved.x - input.x, resolved.z - input.z);
  const nextStuck = movedDist < step * 0.15 ? input.stuckTimer + dt : 0;

  let finalWp = wpIdx;
  let nextState: NpcBehaviorState = avoiding
    ? "avoiding"
    : slot.state === "running"
      ? "running"
      : slot.state === "travelling"
        ? "travelling"
        : "walking";

  if (nextStuck > 2.4) {
    finalWp = (wpIdx + 1) % input.waypoints.length;
    nextState = "returning";
  }

  const targetYaw = Math.atan2(dirX, dirZ);
  const nextYaw = input.yaw + normalizeAngleDiff(targetYaw, input.yaw) * (1 - Math.exp(-8 * dt));

  return {
    x: resolved.x,
    z: resolved.z,
    yaw: nextYaw,
    wpIndex: finalWp,
    dwellTimer: 0,
    stuckTimer: nextStuck > 2.4 ? 0 : nextStuck,
    state: nextState,
    speedNow: desiredSpeed,
    activityLabel: avoiding ? "Navigating Around Traffic & Obstacles" : slot.activityLabel,
    isMoving: true,
    isGreetingPlayer: false,
  };
}

export function shouldUpdateNpcFrame(
  distToPlayerM: number,
  frameCounter: number,
  nearThresholdM = 45
): boolean {
  if (distToPlayerM <= nearThresholdM) return true;
  if (distToPlayerM <= 110) return frameCounter % 2 === 0;
  return frameCounter % 4 === 0;
}

// ============================================================================
// 2. CAMPAIGN-AWARE STORY CHARACTER INTERACTIONS
// ============================================================================

export interface CampaignDialogueContext {
  loshMet: boolean;
  collected: number;
  deposited: number;
  assembledStages: number;
  districtId: string;
  insideBuilding: string | null;
  hour: number;
}

export interface StoryCharacterResponse {
  speaker: "LOSH" | "Dr. Mitu" | "Gautham";
  speakerId: "losh" | "mitu" | "gautham";
  mood: string;
  line: string;
  activityHint: string;
}

export function getLoshContextualDialogue(ctx: CampaignDialogueContext): StoryCharacterResponse {
  if (!ctx.loshMet) {
    return {
      speaker: "LOSH",
      speakerId: "losh",
      mood: "curious",
      line: "I am in the City School Library! Come meet me here before we head across Chennai.",
      activityHint: "Visit City School Library to meet LOSH.",
    };
  }
  if (ctx.insideBuilding === "mall") {
    return {
      speaker: "LOSH",
      speakerId: "losh",
      mood: "warm",
      line: "T. Nagar Mall is glowing tonight, Rex! Grab a snack or rest before our next regional drive.",
      activityHint: "Explore Mall shops or grab food together.",
    };
  }
  if (ctx.assembledStages >= 7) {
    return {
      speaker: "LOSH",
      speakerId: "losh",
      mood: "proud",
      line: "All seven spacecraft stages are assembled! I cannot wait to watch you launch to Orbit, Rex.",
      activityHint: "Proceed to Launch Complex for the 20-stage rocket sequence.",
    };
  }
  if (ctx.collected >= 250) {
    return {
      speaker: "LOSH",
      speakerId: "losh",
      mood: "encouraging",
      line: `Over halfway there—${ctx.collected} of 500 components secured! Let us check the next site on Place Radar.`,
      activityHint: "Continue collecting regional components or deposit at HQ.",
    };
  }
  const timePhrase = ctx.hour >= 18 || ctx.hour < 5 ? "under the Chennai evening lights" : "on this clear Chennai day";
  return {
    speaker: "LOSH",
    speakerId: "losh",
    mood: "friendly",
    line: `Exploring ${timePhrase} with you feels amazing, Rex. Ready to roll whenever you are!`,
    activityHint: "Drive together or visit regional extraction sites.",
  };
}

export function getMituContextualBriefing(ctx: CampaignDialogueContext): StoryCharacterResponse {
  if (ctx.assembledStages >= 7) {
    return {
      speaker: "Dr. Mitu",
      speakerId: "mitu",
      mood: "excited",
      line: "Rex, our Wildarion vessel is flight-certified across all 7 stages. Head to the Launch Pad!",
      activityHint: "Open Launch Complex from Wildarion Space HQ.",
    };
  }
  if (ctx.collected > ctx.deposited) {
    const carried = ctx.collected - ctx.deposited;
    return {
      speaker: "Dr. Mitu",
      speakerId: "mitu",
      mood: "focused",
      line: `Good work, little brother! You are carrying ${carried} components—deposit them at HQ so we can assemble the next stage.`,
      activityHint: "Deposit carried components at Wildarion Spaceport HQ.",
    };
  }
  return {
    speaker: "Dr. Mitu",
    speakerId: "mitu",
    mood: "scientific",
    line: `We have ${ctx.deposited}/500 components logged across 72 Indian sites. Keep our engineering ledger balanced, Rex.`,
    activityHint: "Track remaining sites on Place Radar.",
  };
}

export function getGauthamLogisticsUpdate(ctx: CampaignDialogueContext): StoryCharacterResponse {
  const remaining = Math.max(0, 500 - ctx.collected);
  if (remaining === 0 && ctx.deposited < 500) {
    return {
      speaker: "Gautham",
      speakerId: "gautham",
      mood: "efficient",
      line: "All 500 units are collected! Dr. Mitu's bay is clear—return to Spaceport HQ for final deposit.",
      activityHint: "Return to HQ Bay to deposit remaining components.",
    };
  }
  return {
    speaker: "Gautham",
    speakerId: "gautham",
    mood: "helpful",
    line: `Logistics update, Rex: ${remaining} component units remain across the 36 State/UT routes. Bus, Metro, and EV Taxis are running on schedule.`,
    activityHint: "Check Place Radar or Chennai Transit for fast routes.",
  };
}

// ============================================================================
// 3. DYNAMIC WORLD EVENTS (EARTH & MOON) & LIVING WORLD SAVE STATE
// ============================================================================

export interface DynamicWorldEventDef {
  id: string;
  world: "earth" | "moon";
  title: string;
  districtOrSector: string;
  category: "community" | "science" | "transit" | "exploration";
  description: string;
  pos: [number, number, number];
  hourRange: [number, number];
  rewardCoins: number;
  rewardXp: number;
  trustGain: number;
}

export const DYNAMIC_WORLD_EVENTS_19: ReadonlyArray<DynamicWorldEventDef> = [
  {
    id: "evt_earth_chai_rush",
    world: "earth",
    title: "Adyar Morning Chai Gathering",
    districtOrSector: "Adyar Residential",
    category: "community",
    description: "Neighbours & commuters gather at Chai Corner for fresh ginger tea and route tips.",
    pos: [14, 0, 58],
    hourRange: [6, 12],
    rewardCoins: 35,
    rewardXp: 45,
    trustGain: 5,
  },
  {
    id: "evt_earth_school_expo",
    world: "earth",
    title: "City School Science Fair Prep",
    districtOrSector: "City School",
    category: "science",
    description: "Help LOSH & students calibrate the solar rover exhibit in the courtyard.",
    pos: [-98, 0, -54],
    hourRange: [8, 17],
    rewardCoins: 50,
    rewardXp: 70,
    trustGain: 10,
  },
  {
    id: "evt_earth_metro_sync",
    world: "earth",
    title: "Anna Salai Metro Peak Sync",
    districtOrSector: "T. Nagar Central",
    category: "transit",
    description: "Check elevated Metro Sky-Station arrival telemetry and commuter flow.",
    pos: [56, 0, -180],
    hourRange: [7, 21],
    rewardCoins: 40,
    rewardXp: 55,
    trustGain: 6,
  },
  {
    id: "evt_earth_hq_telemetry",
    world: "earth",
    title: "Wildarion Telemetry Calibration",
    districtOrSector: "Wildarion Spaceport HQ",
    category: "science",
    description: "Assist Dr. Mitu and Gautham with clean-room radar sweep calibration.",
    pos: [0, 0, -320],
    hourRange: [0, 24],
    rewardCoins: 60,
    rewardXp: 80,
    trustGain: 10,
  },
  {
    id: "evt_earth_museum_archive",
    world: "earth",
    title: "Chennai Heritage Starlight Archive",
    districtOrSector: "Mylapore & Museum",
    category: "exploration",
    description: "Inspect ancient celestial navigation charts exhibited at Chennai Museum.",
    pos: [0, 0, -120],
    hourRange: [9, 20],
    rewardCoins: 45,
    rewardXp: 65,
    trustGain: 7,
  },
  {
    id: "evt_moon_solar_align",
    world: "moon",
    title: "Crater Rim Solar Alignment",
    districtOrSector: "Sector 01 • Base",
    category: "science",
    description: "Verify solar array tracking angles along the 2400m lunar settlement rim.",
    pos: [18, 0, -24],
    hourRange: [0, 24],
    rewardCoins: 65,
    rewardXp: 90,
    trustGain: 8,
  },
  {
    id: "evt_moon_biodome_harvest",
    world: "moon",
    title: "Hydroponics Bio-Dome Harvest",
    districtOrSector: "Lunar Greenhouse",
    category: "community",
    description: "Collect fresh lunar herbs and check oxygen output for the settlement crew.",
    pos: [-22, 0, 14],
    hourRange: [0, 24],
    rewardCoins: 55,
    rewardXp: 75,
    trustGain: 8,
  },
];

export interface LivingWorldSaveState {
  version: 1;
  activeEventId: string | null;
  completedEventIds: string[];
  loshTrust: number;
  mituTrust: number;
  gauthamTrust: number;
  visitedLocations: string[];
  lastUpdatedIso: string;
}

export function createInitialLivingWorldState(): LivingWorldSaveState {
  return {
    version: 1,
    activeEventId: null,
    completedEventIds: [],
    loshTrust: 10,
    mituTrust: 20,
    gauthamTrust: 15,
    visitedLocations: [],
    lastUpdatedIso: new Date().toISOString(),
  };
}

export function isDynamicEventAvailable(
  evt: DynamicWorldEventDef,
  hour: number,
  completedIds: ReadonlyArray<string>
): boolean {
  if (completedIds.includes(evt.id)) return false;
  const h = ((hour % 24) + 24) % 24;
  const [start, end] = evt.hourRange;
  if (start === 0 && end === 24) return true;
  if (start <= end) return h >= start && h <= end;
  return h >= start || h <= end;
}

export function startLivingWorldEvent(
  state: LivingWorldSaveState,
  eventId: string
): LivingWorldSaveState {
  const exists = DYNAMIC_WORLD_EVENTS_19.some((e) => e.id === eventId);
  if (!exists || state.completedEventIds.includes(eventId)) return state;
  return {
    ...state,
    activeEventId: eventId,
    lastUpdatedIso: new Date().toISOString(),
  };
}

export function completeLivingWorldEvent(
  state: LivingWorldSaveState,
  eventId: string
): { next: LivingWorldSaveState; rewardCoins: number; rewardXp: number } {
  const evt = DYNAMIC_WORLD_EVENTS_19.find((e) => e.id === eventId);
  if (!evt || state.completedEventIds.includes(eventId)) {
    return { next: state, rewardCoins: 0, rewardXp: 0 };
  }
  const next: LivingWorldSaveState = {
    ...state,
    activeEventId: state.activeEventId === eventId ? null : state.activeEventId,
    completedEventIds: [...state.completedEventIds, eventId],
    loshTrust:
      evt.id === "evt_earth_school_expo" || evt.id === "evt_earth_chai_rush"
        ? Math.min(100, state.loshTrust + evt.trustGain)
        : state.loshTrust,
    mituTrust:
      evt.id === "evt_earth_hq_telemetry" || evt.id === "evt_moon_solar_align"
        ? Math.min(100, state.mituTrust + evt.trustGain)
        : state.mituTrust,
    gauthamTrust:
      evt.id === "evt_earth_metro_sync" || evt.id === "evt_earth_hq_telemetry"
        ? Math.min(100, state.gauthamTrust + evt.trustGain)
        : state.gauthamTrust,
    lastUpdatedIso: new Date().toISOString(),
  };
  return { next, rewardCoins: evt.rewardCoins, rewardXp: evt.rewardXp };
}

export function recordVisitedLocation(
  state: LivingWorldSaveState,
  locationId: string
): LivingWorldSaveState {
  if (!locationId || state.visitedLocations.includes(locationId)) return state;
  return {
    ...state,
    visitedLocations: [...state.visitedLocations, locationId],
    lastUpdatedIso: new Date().toISOString(),
  };
}

export function migrateLivingWorldState(raw: unknown): LivingWorldSaveState {
  const fallback = createInitialLivingWorldState();
  if (!raw || typeof raw !== "object") return fallback;
  const r = raw as Partial<LivingWorldSaveState>;
  return {
    version: 1,
    activeEventId: typeof r.activeEventId === "string" ? r.activeEventId : null,
    completedEventIds: Array.isArray(r.completedEventIds)
      ? r.completedEventIds.filter((x): x is string => typeof x === "string")
      : [],
    loshTrust: typeof r.loshTrust === "number" ? Math.max(0, Math.min(100, r.loshTrust)) : fallback.loshTrust,
    mituTrust: typeof r.mituTrust === "number" ? Math.max(0, Math.min(100, r.mituTrust)) : fallback.mituTrust,
    gauthamTrust:
      typeof r.gauthamTrust === "number" ? Math.max(0, Math.min(100, r.gauthamTrust)) : fallback.gauthamTrust,
    visitedLocations: Array.isArray(r.visitedLocations)
      ? r.visitedLocations.filter((x): x is string => typeof x === "string")
      : [],
    lastUpdatedIso: typeof r.lastUpdatedIso === "string" ? r.lastUpdatedIso : fallback.lastUpdatedIso,
  };
}
