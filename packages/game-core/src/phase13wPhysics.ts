/**
 * PHASE 13W — UNIFIED GRAVITY, LUNAR LOW-G, ZERO-G & ANTI-GRAVITY PHYSICS CORE
 * Single pure TypeScript controller shared by EarthWorldScene (Chennai + 36 regions),
 * LunarSettlementScene (Moon + hover/drone), future orbital EVA scenes, and Vitest.
 */

export type PhysicsEnvironmentId =
  | "earth"
  | "interior"
  | "moon"
  | "space_zero_g"
  | "anti_gravity";

export interface GravityProfile {
  id: PhysicsEnvironmentId;
  label: string;
  realGravityMs2: number;
  /** Tuned gameplay vertical acceleration (m/s^2) matching real feel without floaty lag */
  gameGravity: number;
  jumpVelocity: number;
  groundTraction: number;
  airControl: number;
  maxFallSpeed: number;
  dragPerSec: number;
}

export const PHYSICS_PROFILES: Record<PhysicsEnvironmentId, GravityProfile> = {
  earth: {
    id: "earth",
    label: "Earth Standard Gravity (1.0G)",
    realGravityMs2: 9.81,
    gameGravity: 15.6,
    jumpVelocity: 5.8,
    groundTraction: 14.0,
    airControl: 0.45,
    maxFallSpeed: 28.0,
    dragPerSec: 0.0,
  },
  interior: {
    id: "interior",
    label: "Building Interior (1.0G)",
    realGravityMs2: 9.81,
    gameGravity: 15.6,
    jumpVelocity: 4.8,
    groundTraction: 16.0,
    airControl: 0.35,
    maxFallSpeed: 22.0,
    dragPerSec: 0.0,
  },
  moon: {
    id: "moon",
    label: "Lunar Low Gravity (1.62 m/s² ≈ 0.165G)",
    realGravityMs2: 1.62,
    gameGravity: 3.9,
    jumpVelocity: 4.45,
    groundTraction: 8.5,
    airControl: 0.72,
    maxFallSpeed: 10.5,
    dragPerSec: 0.25,
  },
  space_zero_g: {
    id: "space_zero_g",
    label: "Outer Space Microgravity (0.0G)",
    realGravityMs2: 0.0,
    gameGravity: 0.0,
    jumpVelocity: 0.0,
    groundTraction: 1.2,
    airControl: 1.0,
    maxFallSpeed: 8.0,
    dragPerSec: 1.4,
  },
  anti_gravity: {
    id: "anti_gravity",
    label: "Controlled Anti-Gravity Hover",
    realGravityMs2: 0.0,
    gameGravity: 0.0,
    jumpVelocity: 0.0,
    groundTraction: 6.0,
    airControl: 0.9,
    maxFallSpeed: 6.0,
    dragPerSec: 3.8,
  },
};

export interface VerticalPhysicsState {
  y: number;
  vy: number;
  grounded: boolean;
  airTime: number;
  energy: number; // 0..100 for anti-gravity hover
}

export interface VerticalPhysicsStepInput {
  state: VerticalPhysicsState;
  env: PhysicsEnvironmentId;
  floorY: number;
  ceilingY?: number;
  dt: number;
  jumpPressed?: boolean;
  thrustInput?: number; // -1..+1 vertical thrust for zero-G / anti-gravity
  antiGravityActive?: boolean;
}

export interface VerticalPhysicsStepResult {
  next: VerticalPhysicsState;
  jumped: boolean;
  landed: boolean;
  landingSpeed: number;
  effectiveEnv: PhysicsEnvironmentId;
}

export function stepVerticalPhysics(input: VerticalPhysicsStepInput): VerticalPhysicsStepResult {
  const dt = Math.min(Math.max(input.dt, 0), 0.05);
  const { floorY, ceilingY = 180, thrustInput = 0 } = input;
  let { y, vy, grounded, airTime, energy } = input.state;

  const canHover = Boolean(input.antiGravityActive) && energy > 0;
  const effectiveEnv: PhysicsEnvironmentId = canHover ? "anti_gravity" : input.env;
  const profile = PHYSICS_PROFILES[effectiveEnv];

  let jumped = false;
  let landed = false;
  let landingSpeed = 0;

  if (effectiveEnv === "anti_gravity") {
    const targetVy = Math.max(-6, Math.min(6, thrustInput * 5.2));
    vy += (targetVy - vy) * (1 - Math.exp(-6.5 * dt));
    y += vy * dt;
    energy = Math.max(0, energy - (Math.abs(thrustInput) > 0.05 ? 11 : 4) * dt);
    grounded = false;
    airTime += dt;
  } else if (effectiveEnv === "space_zero_g") {
    vy += thrustInput * 6.0 * dt;
    vy *= Math.exp(-profile.dragPerSec * dt);
    vy = Math.max(-profile.maxFallSpeed, Math.min(profile.maxFallSpeed, vy));
    y += vy * dt;
    grounded = false;
    airTime += dt;
  } else {
    energy = Math.min(100, energy + 14 * dt);
    if (input.jumpPressed && grounded && y <= floorY + 0.08) {
      vy = profile.jumpVelocity;
      grounded = false;
      jumped = true;
    }
    if (!grounded || vy > 0) {
      vy -= profile.gameGravity * dt;
      if (profile.dragPerSec > 0) {
        vy *= Math.exp(-profile.dragPerSec * dt);
      }
      vy = Math.max(-profile.maxFallSpeed, vy);
      y += vy * dt;
      airTime += dt;
    } else {
      y = floorY;
      vy = 0;
    }
  }

  // Clamp floor & ceiling so Rex never sinks below terrain or clips sky ceiling
  if (y <= floorY) {
    if (!grounded && vy < -0.5) {
      landed = true;
      landingSpeed = Math.abs(vy);
    }
    y = floorY;
    if (vy < 0) vy = 0;
    grounded = effectiveEnv !== "space_zero_g";
    airTime = 0;
  }
  if (y >= ceilingY) {
    y = ceilingY;
    if (vy > 0) vy = 0;
  }

  return {
    next: { y, vy, grounded, airTime, energy },
    jumped,
    landed,
    landingSpeed,
    effectiveEnv,
  };
}

export function resolvePhysicsTransition(
  from: PhysicsEnvironmentId,
  to: PhysicsEnvironmentId,
  state: VerticalPhysicsState
): { next: VerticalPhysicsState; notice: string } {
  const target = PHYSICS_PROFILES[to];
  const clampedVy = Math.max(-target.maxFallSpeed, Math.min(target.maxFallSpeed, state.vy * 0.5));
  return {
    next: {
      ...state,
      vy: to === "space_zero_g" ? clampedVy * 0.4 : clampedVy,
      grounded: to !== "space_zero_g" && state.grounded,
      energy: to === "earth" || to === "interior" ? 100 : state.energy,
    },
    notice: `Physics switched: ${PHYSICS_PROFILES[from].label} → ${target.label}`,
  };
}
