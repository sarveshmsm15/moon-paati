/**
 * PHASE 14 — BATCH 7 (PHASES 031–035): LUNAR LAVA TUBES, DUST STORMS, LOW-G, O2 & RADIATION
 * - Phase 031: Lunar Lava Tubes
 * - Phase 032: Lunar Dust Storms
 * - Phase 033: Advanced Low-Gravity Physics
 * - Phase 034: Oxygen Management
 * - Phase 035: Radiation Protection
 */

// ============================================================================
// PHASE 031 — LUNAR LAVA TUBES
// ============================================================================

export interface LunarLavaTubeDef {
  id: string;
  name: string;
  pos: [number, number, number];
  lengthM: number;
  thermalVentKelvin: number;
}

export const LUNAR_LAVA_TUBES: LunarLavaTubeDef[] = [
  { id: "tube_marius", name: "Marius Hills Lava Tube", pos: [-65, 0, -140], lengthM: 320, thermalVentKelvin: 295 },
  { id: "tube_imbrium", name: "Mare Imbrium Basalt Conduit", pos: [90, 0, -165], lengthM: 260, thermalVentKelvin: 280 },
];

// ============================================================================
// PHASE 032 — LUNAR DUST STORMS
// ============================================================================

export type LunarDustStormLevel = "clear" | "electrostatic_haze" | "dust_squall";

export const LUNAR_DUST_STORM_PRESETS: Record<
  LunarDustStormLevel,
  { label: string; particleCount: number; visibilityM: number; o2DrainMult: number }
> = {
  clear: { label: "Clear Vacuum", particleCount: 0, visibilityM: 600, o2DrainMult: 1.0 },
  electrostatic_haze: { label: "Electrostatic Haze", particleCount: 180, visibilityM: 260, o2DrainMult: 1.2 },
  dust_squall: { label: "Solar-Wind Dust Squall", particleCount: 420, visibilityM: 120, o2DrainMult: 1.5 },
};

// ============================================================================
// PHASE 033 — ADVANCED LOW-GRAVITY PHYSICS
// ============================================================================

export const LOW_G_TUNING = {
  gravityMps2: 1.62, // 0.165G lunar surface gravity
  airDrag: 0.04,
  momentumPreserve: 0.92,
} as const;

export function computeLunarMomentumVector(
  curVx: number,
  curVz: number,
  inputX: number,
  inputZ: number,
  dtSec: number,
  accel = 14
): { vx: number; vz: number } {
  const safeDt = Math.max(0, Math.min(0.1, dtSec));
  const damp = Math.pow(LOW_G_TUNING.momentumPreserve, safeDt * 10);
  return {
    vx: +(curVx * damp + inputX * accel * safeDt).toFixed(4),
    vz: +(curVz * damp + inputZ * accel * safeDt).toFixed(4),
  };
}

// ============================================================================
// PHASE 034 — OXYGEN MANAGEMENT
// ============================================================================

export interface OxygenStationDef {
  id: string;
  name: string;
  pos: [number, number, number];
}

export const OXYGEN_REFILL_STATIONS: OxygenStationDef[] = [
  { id: "o2_kitchen", name: "Paati's Kitchen Airlock", pos: [8, 0, -6] },
  { id: "o2_polar", name: "Polar Ridge O2 Pylon", pos: [-140, 0, -135] },
  { id: "o2_tycho", name: "Tycho Rim Refill Pod", pos: [142, 0, 88] },
];

// ============================================================================
// PHASE 035 — RADIATION PROTECTION
// ============================================================================

export interface RadiationZoneDef {
  id: string;
  name: string;
  pos: [number, number, number];
  radiusM: number;
  radPerSec: number;
}

export const RADIATION_ZONES: RadiationZoneDef[] = [
  { id: "rad_ridge", name: "Solar Flare Ridge", pos: [120, 0, -90], radiusM: 28, radPerSec: 3.5 },
  { id: "rad_rim", name: "Unshielded Crater Rim", pos: [150, 0, 95], radiusM: 26, radPerSec: 2.8 },
];

export interface MoonSurvivalBatch7State {
  oxygenPct: number;
  radiationShieldPct: number;
  radExposure: number;
  dustStorm: LunarDustStormLevel;
  surveyedTubeIds: string[];
  shieldUpgraded: boolean;
}

export function createInitialMoonBatch7State(): MoonSurvivalBatch7State {
  return {
    oxygenPct: 100,
    radiationShieldPct: 100,
    radExposure: 0,
    dustStorm: "clear",
    surveyedTubeIds: [],
    shieldUpgraded: false,
  };
}

export function stepOxygenAndRadiation(
  state: MoonSurvivalBatch7State,
  playerX: number,
  playerZ: number,
  dtSec: number
): MoonSurvivalBatch7State {
  const safeDt = Math.max(0, Math.min(1.0, dtSec));
  const nearO2 = OXYGEN_REFILL_STATIONS.some(
    (s) => Math.hypot(playerX - s.pos[0], playerZ - s.pos[2]) < 12
  );
  const drainMult = LUNAR_DUST_STORM_PRESETS[state.dustStorm].o2DrainMult;
  const nextO2 = nearO2
    ? Math.min(100, state.oxygenPct + 18 * safeDt)
    : Math.max(5, state.oxygenPct - 0.35 * drainMult * safeDt);

  let inRad = 0;
  for (const rz of RADIATION_ZONES) {
    if (Math.hypot(playerX - rz.pos[0], playerZ - rz.pos[2]) < rz.radiusM) {
      inRad = Math.max(inRad, rz.radPerSec);
    }
  }
  const shieldFactor = state.shieldUpgraded ? 0.35 : 0.7;
  const nextRad =
    inRad > 0
      ? Math.min(100, state.radExposure + inRad * shieldFactor * safeDt)
      : Math.max(0, state.radExposure - 1.5 * safeDt);

  return {
    ...state,
    oxygenPct: +nextO2.toFixed(1),
    radExposure: +nextRad.toFixed(1),
  };
}

export function surveyLavaTube(state: MoonSurvivalBatch7State, tubeId: string) {
  const tube = LUNAR_LAVA_TUBES.find((t) => t.id === tubeId);
  if (!tube || state.surveyedTubeIds.includes(tubeId)) return { ok: false, next: state };
  return {
    ok: true,
    tube,
    next: { ...state, surveyedTubeIds: [...state.surveyedTubeIds, tubeId] },
  };
}

export function refillOxygenTank(state: MoonSurvivalBatch7State): MoonSurvivalBatch7State {
  return { ...state, oxygenPct: 100 };
}

export function equipRadiationShielding(state: MoonSurvivalBatch7State): MoonSurvivalBatch7State {
  return { ...state, shieldUpgraded: true, radiationShieldPct: 100, radExposure: 0 };
}
