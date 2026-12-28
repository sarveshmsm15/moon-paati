/**
 * MOON PAATI — Ultimate Space Exploration Expansion Core
 * Extends the existing Wildarion Spaces campaign (`wildarion.ts`) without
 * duplicating existing officers, qualification challenges, or save keys.
 */

export type ChapterId = "earth" | "orbit" | "moon" | "paati" | "beyond";

export interface GameChapterDef {
  number: number;
  id: ChapterId;
  title: string;
  subtitle: string;
  route: string;
  summary: string;
}

export const GAME_CHAPTERS_5: GameChapterDef[] = [
  {
    number: 1,
    id: "earth",
    title: "EARTH — LOSH & Kaelen Vance",
    subtitle: "Love Story & 1G City",
    route: "/earth",
    summary: "Playable sunlit Earth city with 1G gravity, Love Park, party pups, and Earth Flight Certificate.",
  },
  {
    number: 2,
    id: "orbit",
    title: "ORBIT — Survive the Journey",
    subtitle: "Spacecraft & EVA",
    route: "/orbit",
    summary: "Interactive cockpit, 6 playable orbital missions, Dynamic Mission Director, and crew trust.",
  },
  {
    number: 3,
    id: "moon",
    title: "THE MOON — Discover a New World",
    subtitle: "100 km × 100 km",
    route: "/play?mode=solo",
    summary: "100 sectors, lunar survival, vehicles, base construction, 24+ aliens, and 100 challenges.",
  },
  {
    number: 4,
    id: "paati",
    title: "PAATI — The Lunar Cooking Adventure",
    subtitle: "Kitchen & Greenhouse",
    route: "/play?mode=solo",
    summary: "Rare ingredients, hydroponic farming, zero-G cooking, deliveries, and crew feasts.",
  },
  {
    number: 5,
    id: "beyond",
    title: "BEYOND THE MOON — The Unknown",
    subtitle: "Ancient Civilisation",
    route: "/orbit",
    summary: "Mystery signal, ancient artefacts, secret ruins, boss encounters, and future destinations.",
  },
];

export interface DynamicConditionDef {
  id: string;
  title: string;
  subsystem: "ENGINES" | "COMMS" | "WEATHER" | "POWER" | "NAVIGATION" | "EQUIPMENT" | "CREW" | "TELEMETRY";
  symptom: string;
  recoveryAction: string;
  rewardBonusCoins: number;
}

export const DYNAMIC_CONDITIONS_10: DynamicConditionDef[] = [
  { id: "dyn_engine", title: "Engine Anomaly", subsystem: "ENGINES", symptom: "Vernier thruster pressure oscillating ±6%.", recoveryAction: "Purge line & re-verify chamber curve", rewardBonusCoins: 45 },
  { id: "dyn_comms", title: "Communication Blackout", subsystem: "COMMS", symptom: "Orbital relay behind horizon cone.", recoveryAction: "Route telemetry through backup UHF satellite", rewardBonusCoins: 40 },
  { id: "dyn_weather", title: "Weather Hold", subsystem: "WEATHER", symptom: "Upper-level wind shear detected.", recoveryAction: "Hold 30s and approve updated window", rewardBonusCoins: 30 },
  { id: "dyn_power", title: "Power Failure", subsystem: "POWER", symptom: "Main solar bus tripped during eclipse.", recoveryAction: "Shed cabin lighting & lock auxiliary fuel cell", rewardBonusCoins: 50 },
  { id: "dyn_nav", title: "Navigation Problem", subsystem: "NAVIGATION", symptom: "Star tracker drift exceeds 0.4°.", recoveryAction: "Cross-check IMU & recalibrate optical lock", rewardBonusCoins: 55 },
  { id: "dyn_equip", title: "Damaged Equipment", subsystem: "EQUIPMENT", symptom: "External grapple latch sensor loose.", recoveryAction: "Run robotic arm reseat sequence", rewardBonusCoins: 45 },
  { id: "dyn_crew", title: "Crew Disagreement", subsystem: "CREW", symptom: "Commander favors delay; Engineer favors burn.", recoveryAction: "Hold safety briefing & confirm joint sign-off", rewardBonusCoins: 40 },
  { id: "dyn_abort", title: "Countdown Abort", subsystem: "ENGINES", symptom: "Automated safe-mode triggered at T-6s.", recoveryAction: "Complete safing checklist & re-arm ignition", rewardBonusCoins: 60 },
  { id: "dyn_telemetry", title: "Unexpected Telemetry", subsystem: "TELEMETRY", symptom: "Two cabin sensors disagree by 11°C.", recoveryAction: "Isolate noisy probe & switch to bus B", rewardBonusCoins: 35 },
  { id: "dyn_shortage", title: "Equipment Shortage", subsystem: "EQUIPMENT", symptom: "Reserve coolant canister below margin.", recoveryAction: "Reallocate secondary loop from cargo bay", rewardBonusCoins: 45 },
];

export interface DynamicScenarioResult {
  seed: number;
  difficulty: "standard" | "veteran" | "commander";
  conditions: DynamicConditionDef[];
  bonusMultiplier: number;
}

/**
 * Deterministic Dynamic Mission Director.
 * Factors player history (attempts, failures, active faults) so every replay
 * feels distinct yet stays completely reproducible in tests.
 */
export function selectDynamicScenario(input: {
  seed: number;
  attempts: number;
  failedCount: number;
  activeFaultCount: number;
  difficulty: "standard" | "veteran" | "commander";
}): DynamicScenarioResult {
  const count = input.difficulty === "commander" ? 3 : input.difficulty === "veteran" ? 2 : 1;
  const h = Math.abs(
    Math.imul(input.seed + 17, 2654435761) ^
      Math.imul(input.attempts + 3, 1597334677) ^
      Math.imul(input.failedCount + 5, 3812015801) ^
      Math.imul(input.activeFaultCount + 7, 1013904223)
  );
  const picked: DynamicConditionDef[] = [];
  for (let i = 0; i < count; i++) {
    const idx = (h + i * 3) % DYNAMIC_CONDITIONS_10.length;
    const item = DYNAMIC_CONDITIONS_10[idx];
    if (!picked.some((p) => p.id === item.id)) picked.push(item);
  }
  const bonusMultiplier = input.difficulty === "commander" ? 1.5 : input.difficulty === "veteran" ? 1.25 : 1.0;
  return { seed: input.seed, difficulty: input.difficulty, conditions: picked, bonusMultiplier };
}

export interface CockpitSystemDef {
  id: string;
  label: string;
  code: string;
  description: string;
}

export const COCKPIT_SYSTEMS_8: CockpitSystemDef[] = [
  { id: "power_bus", label: "Auxiliary Power Bus", code: "PWR", description: "Balances solar array & fuel-cell output." },
  { id: "life_support", label: "O2 Life Support", code: "ECL", description: "Scrubs CO2 and holds cabin at 14.7 psi." },
  { id: "comms_uplink", label: "S-Band Comms Uplink", code: "COM", description: "Maintains voice & telemetry with Wildarion HQ." },
  { id: "rcs_attitude", label: "RCS Thruster Quads", code: "RCS", description: "Fine pitch/yaw/roll attitude stabilisation." },
  { id: "nav_computer", label: "Guidance & Star Lock", code: "NAV", description: "Optical star tracker paired with backup IMU." },
  { id: "thermal_loop", label: "Thermal Radiator Loop", code: "THM", description: "Dumps cabin heat into sunlit orbit." },
  { id: "cargo_lock", label: "Cargo Bay Latches", code: "CRG", description: "Secures EVA tools & lunar science payloads." },
  { id: "lunar_radar", label: "Lunar Approach Radar", code: "RDR", description: "Tracks docking beacons & descent altitude." },
];

export interface OrbitalMissionDef {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  summary: string;
  requiredSystemIds: string[];
  steps: string[];
  rewardCoins: number;
  rewardXp: number;
  trustBonusNpcId: string;
}

export const ORBITAL_MISSIONS_6: OrbitalMissionDef[] = [
  {
    id: "orb_01",
    number: 1,
    title: "First Orbit",
    subtitle: "Earth Horizon Checkout",
    summary: "Verify cabin stability, observe Earth's curvature, and lock Wildarion voice comms.",
    requiredSystemIds: ["life_support", "comms_uplink"],
    steps: [
      "Observe Earth from the cupola window",
      "Stabilise capsule orientation with RCS",
      "Confirm telemetry lock with Mission Control",
    ],
    rewardCoins: 110,
    rewardXp: 180,
    trustBonusNpcId: "npc_dir",
  },
  {
    id: "orb_02",
    number: 2,
    title: "Spacewalk (EVA)",
    subtitle: "Exterior Hull Inspection",
    summary: "Don EVA suit, attach safety tether, inspect damaged thermal panel, and return safely.",
    requiredSystemIds: ["life_support", "cargo_lock"],
    steps: [
      "Check EVA suit seals & oxygen reserve",
      "Attach safety tether and depressurise airlock",
      "Inspect external radiator panel & retrieve sensor pod",
    ],
    rewardCoins: 160,
    rewardXp: 260,
    trustBonusNpcId: "npc_med",
  },
  {
    id: "orb_03",
    number: 3,
    title: "Satellite Rescue",
    subtitle: "Relay Recovery",
    summary: "Rendezvous with a drifting relay satellite, repair its transceiver, and restore power.",
    requiredSystemIds: ["comms_uplink", "power_bus"],
    steps: [
      "Close range using controlled micro-burns",
      "Inspect & replace damaged comms module",
      "Restore satellite power bus & confirm carrier signal",
    ],
    rewardCoins: 190,
    rewardXp: 300,
    trustBonusNpcId: "npc_rob",
  },
  {
    id: "orb_04",
    number: 4,
    title: "Orbital Docking",
    subtitle: "Station Capture",
    summary: "Align the capsule with Wildarion Orbital Station and complete soft-capture docking.",
    requiredSystemIds: ["rcs_attitude", "lunar_radar"],
    steps: [
      "Match orbital station velocity below 0.2 m/s",
      "Center docking crosshairs within 1.5° tolerance",
      "Confirm hard-seal ring lock & hatch pressure",
    ],
    rewardCoins: 220,
    rewardXp: 360,
    trustBonusNpcId: "npc_inst",
  },
  {
    id: "orb_05",
    number: 5,
    title: "Navigation Emergency",
    subtitle: "Trajectory Recovery",
    summary: "Diagnose star-tracker glare, compare IMU data, and compute a safe lunar transfer.",
    requiredSystemIds: ["nav_computer", "thermal_loop"],
    steps: [
      "Compare primary star tracker against IMU backup",
      "Recalibrate optical lock & clear drift warning",
      "Upload corrected lunar transfer burn vector",
    ],
    rewardCoins: 240,
    rewardXp: 400,
    trustBonusNpcId: "npc_eng",
  },
  {
    id: "orb_06",
    number: 6,
    title: "Lunar Departure",
    subtitle: "Trans-Lunar Injection",
    summary: "Run final go/no-go across all crew consoles and ignite the burn for the Moon!",
    requiredSystemIds: ["power_bus", "life_support", "comms_uplink", "nav_computer"],
    steps: [
      "Confirm fuel margin & cabin readiness",
      "Receive GO clearance from Cmdr. Vikram",
      "Execute Trans-Lunar Injection burn toward Moon",
    ],
    rewardCoins: 350,
    rewardXp: 600,
    trustBonusNpcId: "npc_cmdr",
  },
];

export const RIVAL_ASTRONAUT = {
  id: "npc_rival",
  name: "Candidate Aarav",
  badge: "WS-02",
  role: "Rival Candidate",
  personality: "Fast, competitive, secretly respects disciplined teammates.",
};

export function applyTrustDelta(current: number, delta: number): number {
  return Math.max(0, Math.min(100, Math.round(current + delta)));
}

export interface BaseModuleDef {
  id: string;
  name: string;
  role: string;
  costCoins: number;
  maxLevel: number;
  powerDraw: string;
}

export const BASE_MODULES_10: BaseModuleDef[] = [
  { id: "bm_habitat", name: "Crew Habitat", role: "Safe pressurized living quarters & sleep pods.", costCoins: 180, maxLevel: 3, powerDraw: "-12 kW" },
  { id: "bm_o2", name: "Oxygen Production", role: "Refills astronaut O2 & supports base expansion.", costCoins: 160, maxLevel: 3, powerDraw: "-15 kW" },
  { id: "bm_solar", name: "Solar Power Array", role: "Generates clean lunar power across daytime.", costCoins: 140, maxLevel: 3, powerDraw: "+45 kW" },
  { id: "bm_battery", name: "Battery Storage", role: "Holds charge through lunar shadow periods.", costCoins: 150, maxLevel: 3, powerDraw: "+20 kWh" },
  { id: "bm_greenhouse", name: "Hydroponic Greenhouse", role: "Grows rare crops for Paati's lunar recipes.", costCoins: 200, maxLevel: 3, powerDraw: "-18 kW" },
  { id: "bm_lab", name: "Research Laboratory", role: "Unlocks alien tech scans & upgrades.", costCoins: 240, maxLevel: 3, powerDraw: "-22 kW" },
  { id: "bm_storage", name: "Resource Storage", role: "Expands mineral, relic & crop capacity.", costCoins: 120, maxLevel: 3, powerDraw: "-5 kW" },
  { id: "bm_garage", name: "Vehicle Garage", role: "Recharges Hover Bike, Rover & Cargo rig.", costCoins: 220, maxLevel: 3, powerDraw: "-14 kW" },
  { id: "bm_comms", name: "Communication Tower", role: "Keeps deep-space telemetry lock with Earth.", costCoins: 170, maxLevel: 3, powerDraw: "-10 kW" },
  { id: "bm_med", name: "Medical Station", role: "Restores health, stamina & suit integrity.", costCoins: 190, maxLevel: 3, powerDraw: "-10 kW" },
];

export const MYSTERY_CLUES_11: Array<{ step: number; id: string; title: string; clue: string; unlock: string }> = [
  { step: 1, id: "mc_01", title: "Mysterious Signal", clue: "Faint repeating pulse detected beneath Sector S22.", unlock: "Signal Tracker" },
  { step: 2, id: "mc_02", title: "Source Triangulation", clue: "Three beacons align toward the Crystal Caverns.", unlock: "Cave Waypoint" },
  { step: 3, id: "mc_03", title: "Buried Structure", clue: "Geometric stone arches older than any known landing.", unlock: "Vault Door" },
  { step: 4, id: "mc_04", title: "Ancient Artefacts", clue: "Golden discs engraved with spice & star charts.", unlock: "Artefact Log" },
  { step: 5, id: "mc_05", title: "Symbol Decoding", clue: "Three glyph sequences unlock the inner chamber.", unlock: "Inner Sanctum" },
  { step: 6, id: "mc_06", title: "Hidden Research Area", clue: "Sealed bio-lab preserved under crystal stasis.", unlock: "Bio-Lab Access" },
  { step: 7, id: "mc_07", title: "Unfamiliar Alien Life", clue: "Docile glowing creatures tending ancient crops.", unlock: "Sanctuary Notes" },
  { step: 8, id: "mc_08", title: "Abandoned Civilisation", clue: "Evidence of a peaceful sky-faring lunar society.", unlock: "Civilisation Codex" },
  { step: 9, id: "mc_09", title: "The Spice Connection", clue: "Ancient hydroponics birthed Paati's rare ingredients.", unlock: "Secret Recipe" },
  { step: 10, id: "mc_10", title: "Guardian Encounter", clue: "Disable the Sentinel to claim the Starlight Core.", unlock: "Starlight Core" },
  { step: 11, id: "mc_11", title: "Beyond the Moon", clue: "Star map reveals Mars, Asteroid Belt & Deep-Space gates.", unlock: "Future Destinations" },
];

export interface SpaceExpansionSaveState {
  activeCockpitSystems: string[];
  completedOrbitalMissionIds: string[];
  missionStepProgress: Record<string, number>;
  crewTrust: Record<string, number>;
  rivalScore: number;
  builtBaseModules: Record<string, number>; // moduleId -> level (1..3)
  unlockedMysteryStep: number; // 0..11
  difficulty: "standard" | "veteran" | "commander";
  survivalMode: "standard" | "relaxed";
}

export const INITIAL_SPACE_EXPANSION_STATE: SpaceExpansionSaveState = {
  activeCockpitSystems: ["life_support", "comms_uplink", "power_bus"],
  completedOrbitalMissionIds: [],
  missionStepProgress: {},
  crewTrust: {
    npc_cmdr: 55,
    npc_inst: 60,
    npc_eng: 52,
    npc_dir: 58,
    npc_med: 65,
    npc_rob: 60,
    npc_ai: 70,
    npc_rival: 40,
  },
  rivalScore: 420,
  builtBaseModules: { bm_habitat: 1, bm_solar: 1 },
  unlockedMysteryStep: 1,
  difficulty: "standard",
  survivalMode: "standard",
};

export type CoopRoleId = "commander" | "pilot" | "engineer" | "comms";

export interface CoopRoleDef {
  id: CoopRoleId;
  title: string;
  responsibility: string;
  allowedActions: string[];
}

export const COOP_ROLES_4: CoopRoleDef[] = [
  {
    id: "commander",
    title: "Mission Commander",
    responsibility: "Coordinates mission decisions, launch go/no-go, and crew abort calls.",
    allowedActions: ["authorize_launch", "abort_mission", "assign_objective"],
  },
  {
    id: "pilot",
    title: "Pilot",
    responsibility: "Controls spacecraft attitude, docking approach, and lunar transfer burn.",
    allowedActions: ["fire_rcs", "execute_docking", "execute_tli_burn"],
  },
  {
    id: "engineer",
    title: "Systems Engineer",
    responsibility: "Diagnoses faults, repairs electrical/thermal systems, and builds base modules.",
    allowedActions: ["repair_fault", "toggle_power_bus", "build_base_module"],
  },
  {
    id: "comms",
    title: "Communications Officer",
    responsibility: "Maintains Earth downlink, telemetry locks, and mystery signal decoding.",
    allowedActions: ["switch_relay", "decode_signal", "send_status_callout"],
  },
];

/**
 * Authoritative role check for cooperative multiplayer missions.
 * Returns true only if the player's assigned role is permitted to execute `action`.
 */
export function validateCoopRoleAction(role: CoopRoleId, action: string): boolean {
  const def = COOP_ROLES_4.find((r) => r.id === role);
  return Boolean(def && def.allowedActions.includes(action));
}

export interface EarthMasteryTrialDef {
  id: string;
  number: number;
  title: string;
  phase: "earth_city" | "gravity_training" | "crew_boarding" | "launch_recovery";
  failureRisk: string;
}

const TRIAL_PREFIXES = [
  "1G Endurance Sprint",
  "Centrifuge 4.5G Hold",
  "Neutral Buoyancy Seal",
  "Robotic Arm Berth",
  "Oxygen Leak Recovery",
  "Crew Seat Harness Lock",
  "Turbopump Abort Reset",
  "Telemetry Drift Check",
  "UHF Backup Switch",
  "Stage Separation Drill",
  "Thermal Louver Purge",
];

/**
 * 55 Pre-Moon Earth & Launch Mastery Trials (recoverable fail-and-retry loop
 * before crew boarding, launch, orbit & Moon arrival).
 */
export const EARTH_MASTERY_TRIALS_55: EarthMasteryTrialDef[] = Array.from({ length: 55 }, (_, i) => {
  const phases: EarthMasteryTrialDef["phase"][] = ["earth_city", "gravity_training", "crew_boarding", "launch_recovery"];
  return {
    id: `emt_${String(i + 1).padStart(2, "0")}`,
    number: i + 1,
    title: `${TRIAL_PREFIXES[i % TRIAL_PREFIXES.length]} #${i + 1}`,
    phase: phases[Math.floor((i * 4) / 55)],
    failureRisk: "Recoverable fault drill — diagnose and retry safely.",
  };
});
