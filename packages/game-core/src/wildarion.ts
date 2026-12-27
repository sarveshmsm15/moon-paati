export type WildarionStageId =
  | "selection"
  | "training"
  | "engineering"
  | "flight_qual";

export type WildarionRankId =
  | "candidate"
  | "junior_astronaut"
  | "qualified_astronaut"
  | "mission_specialist"
  | "lunar_crew"
  | "lunar_explorer";

export type SubsystemStatus = "NOMINAL" | "CAUTION" | "CRITICAL";

export interface WildarionNpcDef {
  id: string;
  name: string;
  role: string;
  department: string;
  personality: string;
  greeting: string;
}

export interface QualificationChallengeDef {
  id: string;
  number: number;
  stage: WildarionStageId;
  stageLabel: string;
  title: string;
  instructorId: string;
  objective: string;
  minScore: number;
  subsystemTested: "FITNESS" | "OXYGEN" | "POWER" | "COMMS" | "AVIONICS" | "ENGINES" | "ROBOTICS" | "NAVIGATION";
  bonusPerk: string;
  failureRisk: string;
}

export interface FaultScenarioDef {
  id: string;
  code: string;
  title: string;
  subsystem: "ENGINES" | "FUEL" | "POWER" | "COMMS" | "WEATHER" | "AVIONICS" | "TELEMETRY" | "SEPARATION" | "NAVIGATION" | "LANDING" | "PRESSURE" | "THERMAL" | "RCS" | "SOLAR";
  severity: "CAUTION" | "CRITICAL";
  symptom: string;
  likelyCause: string;
  diagnosticHint: string;
  correctiveAction: string;
  blocksLaunch: boolean;
}

export interface LaunchStageDef {
  step: number;
  code: string;
  title: string;
  speakerId: string;
  callout: string;
  interactivePrompt: string;
}

export interface CampaignLogEntry {
  id: string;
  timestamp: string;
  kind: "PASS" | "FAIL" | "FAULT" | "REPAIR" | "LAUNCH" | "HOLD";
  title: string;
  detail: string;
}

export interface WildarionCareerState {
  astronautName: string;
  suitColor: string;
  helmetStyle: "gold_visor" | "clear_hud" | "matte_stealth";
  badge: string;
  totalAttempts: number;
  passedChallengeIds: string[];
  failedChallengeIds: string[];
  activeFaultIds: string[];
  resolvedFaultIds: string[];
  challengeScores: Record<string, number>;
  missionLog: CampaignLogEntry[];
  launchCount: number;
  lunarQualified: boolean;
  arrivedOnMoon: boolean;
}

export const INITIAL_WILDARION_CAREER: WildarionCareerState = {
  astronautName: "Candidate Arjun",
  suitColor: "#E2E8F0",
  helmetStyle: "gold_visor",
  badge: "WS-01",
  totalAttempts: 0,
  passedChallengeIds: [],
  failedChallengeIds: [],
  activeFaultIds: ["flt_engine_start", "flt_weather_hold"],
  resolvedFaultIds: [],
  challengeScores: {},
  missionLog: [
    {
      id: "log_init",
      timestamp: "T-00:00",
      kind: "HOLD",
      title: "Candidate Selection Opened",
      detail: "Welcome to WILDARION SPACES. Complete qualification challenges and clear critical faults to authorise lunar launch.",
    },
  ],
  launchCount: 0,
  lunarQualified: false,
  arrivedOnMoon: false,
};

export const WILDARION_NPCS: WildarionNpcDef[] = [
  { id: "npc_cmdr", name: "Cmdr. Vikram Rao", role: "Mission Commander", department: "Command", personality: "Calm, decisive, uncompromising on crew safety.", greeting: "Nobody leaves the pad on luck. Earn your clearance." },
  { id: "npc_inst", name: "Capt. Meera Nair", role: "Chief Flight Instructor", department: "Training", personality: "Sharp, encouraging after real effort.", greeting: "Every simulation you fail here saves a life in orbit." },
  { id: "npc_eng", name: "Chief Eng. Karthik", role: "Chief Engineer", department: "Propulsion & Systems", personality: "Direct, obsessed with clean telemetry.", greeting: "Show me the fault code before you touch a breaker." },
  { id: "npc_dir", name: "Dir. Ananya Sen", role: "Flight Operations Director", department: "Mission Control", personality: "Focused, manages countdown holds cleanly.", greeting: "All consoles report status. One red board holds the stack." },
  { id: "npc_med", name: "Dr. Kavya Iyer", role: "Medical & Survival Officer", department: "Bio-Support", personality: "Warm, meticulous on oxygen reserves.", greeting: "Watch your heart rate and your O2 margin, Candidate." },
  { id: "npc_rob", name: "Dr. Mani Verma", role: "Robotics Specialist", department: "Automation", personality: "Playful inventor of lunar rovers & arms.", greeting: "Steady hands on the manipulator — those relays are fragile." },
  { id: "npc_ai", name: "VIPE-AI", role: "AI Mission Assistant", department: "Avionics", personality: "Crisp, factual telemetry companion.", greeting: "Wildarion telemetry online. Standing by for readiness checks." },
];

export const QUALIFICATION_CHALLENGES_24: QualificationChallengeDef[] = [
  // Stage 1 — Candidate Selection (1-6)
  { id: "wc_01", number: 1, stage: "selection", stageLabel: "Candidate Selection", title: "Physical Endurance Test", instructorId: "npc_med", objective: "Hold steady pacing across the centrifuge fitness assessment.", minScore: 70, subsystemTested: "FITNESS", bonusPerk: "+5% Sprint Stamina", failureRisk: "Fatigue alert lowers medical clearance." },
  { id: "wc_02", number: 2, stage: "selection", stageLabel: "Candidate Selection", title: "Precision Balance Course", instructorId: "npc_inst", objective: "Navigate narrow truss beams under simulated wind drift.", minScore: 70, subsystemTested: "FITNESS", bonusPerk: "+8% Balance Control", failureRisk: "Slip resets EVA timing score." },
  { id: "wc_03", number: 3, stage: "selection", stageLabel: "Candidate Selection", title: "Reaction-Time Test", instructorId: "npc_inst", objective: "Respond rapidly to randomized caution & abort beacons.", minScore: 75, subsystemTested: "AVIONICS", bonusPerk: "Faster Abort Response", failureRisk: "Slow response logs caution." },
  { id: "wc_04", number: 4, stage: "selection", stageLabel: "Candidate Selection", title: "Emergency Decision Assessment", instructorId: "npc_cmdr", objective: "Choose the safest protocol during simultaneous warnings.", minScore: 75, subsystemTested: "NAVIGATION", bonusPerk: "Mission Readiness +5", failureRisk: "Unsafe choice triggers review." },
  { id: "wc_05", number: 5, stage: "selection", stageLabel: "Candidate Selection", title: "Memory & Navigation Check", instructorId: "npc_ai", objective: "Recall orbital approach waypoints and beacon headings.", minScore: 72, subsystemTested: "NAVIGATION", bonusPerk: "+10% Atlas Clarity", failureRisk: "Missed heading delays flight slot." },
  { id: "wc_06", number: 6, stage: "selection", stageLabel: "Candidate Selection", title: "Team Coordination Exercise", instructorId: "npc_dir", objective: "Synchronise callouts with Mission Control consoles.", minScore: 72, subsystemTested: "COMMS", bonusPerk: "Team Sync Bonus", failureRisk: "Desync triggers hold protocol." },

  // Stage 2 — Astronaut Training (7-14)
  { id: "wc_07", number: 7, stage: "training", stageLabel: "Astronaut Training", title: "Spacesuit Prep Under Time Limit", instructorId: "npc_med", objective: "Seal helmet locks, coolant loop, and harness before T-0.", minScore: 75, subsystemTested: "OXYGEN", bonusPerk: "Faster EVA Prep", failureRisk: "Unsealed collar fails check." },
  { id: "wc_08", number: 8, stage: "training", stageLabel: "Astronaut Training", title: "Oxygen Supply Management", instructorId: "npc_med", objective: "Balance primary and backup O2 flow during exertion.", minScore: 75, subsystemTested: "OXYGEN", bonusPerk: "+10% O2 Efficiency", failureRisk: "Rapid drain triggers abort." },
  { id: "wc_09", number: 9, stage: "training", stageLabel: "Astronaut Training", title: "Emergency Airlock Procedure", instructorId: "npc_inst", objective: "Depressurise and isolate an unseated hatch safely.", minScore: 78, subsystemTested: "OXYGEN", bonusPerk: "Airlock Mastery", failureRisk: "Pressure spike locks chamber." },
  { id: "wc_10", number: 10, stage: "training", stageLabel: "Astronaut Training", title: "Zero-Gravity Movement Simulator", instructorId: "npc_inst", objective: "Perform controlled RCS micro-burns inside the neutral bay.", minScore: 75, subsystemTested: "NAVIGATION", bonusPerk: "+10% Zero-G Control", failureRisk: "Over-thrust causes spinout." },
  { id: "wc_11", number: 11, stage: "training", stageLabel: "Astronaut Training", title: "Robotic Arm Control Challenge", instructorId: "npc_rob", objective: "Extract and berth a delicate payload canister smoothly.", minScore: 78, subsystemTested: "ROBOTICS", bonusPerk: "Drone Precision +15%", failureRisk: "Hard impact damages latch." },
  { id: "wc_12", number: 12, stage: "training", stageLabel: "Astronaut Training", title: "Spacecraft Interior Navigation", instructorId: "npc_dir", objective: "Locate emergency valves in dark cabin lighting.", minScore: 74, subsystemTested: "POWER", bonusPerk: "Cabin Layout Recall", failureRisk: "Missed valve stalls prep." },
  { id: "wc_13", number: 13, stage: "training", stageLabel: "Astronaut Training", title: "Emergency Power Restoration", instructorId: "npc_eng", objective: "Prioritise life support buses on auxiliary battery.", minScore: 78, subsystemTested: "POWER", bonusPerk: "+12% Energy Reserve", failureRisk: "Bus overload trips breaker." },
  { id: "wc_14", number: 14, stage: "training", stageLabel: "Astronaut Training", title: "Pressure-Loss Response Sim", instructorId: "npc_med", objective: "Patch hull breach indicator and switch to suit reserve.", minScore: 80, subsystemTested: "OXYGEN", bonusPerk: "Emergency Calm", failureRisk: "Late patch fails survival check." },

  // Stage 3 — Engineering & Survival Qualification (15-22)
  { id: "wc_15", number: 15, stage: "engineering", stageLabel: "Engineering & Survival", title: "Damaged Electrical Circuit Repair", instructorId: "npc_eng", objective: "Bridge faulty power relays without blowing primary fuse.", minScore: 80, subsystemTested: "POWER", bonusPerk: "Lunar Repair Speed +15%", failureRisk: "Short circuit logs fault." },
  { id: "wc_16", number: 16, stage: "engineering", stageLabel: "Engineering & Survival", title: "Spacecraft System Fault Diagnosis", instructorId: "npc_eng", objective: "Trace abnormal telemetry to the root sensor valve.", minScore: 80, subsystemTested: "AVIONICS", bonusPerk: "Fault Scanner Bonus", failureRisk: "Wrong guess leaves fault active." },
  { id: "wc_17", number: 17, stage: "engineering", stageLabel: "Engineering & Survival", title: "Backup Power Restoration", instructorId: "npc_eng", objective: "Bring secondary fuel cell online during blackout.", minScore: 78, subsystemTested: "POWER", bonusPerk: "Fuel Cell Efficiency", failureRisk: "Delayed handoff trips alarms." },
  { id: "wc_18", number: 18, stage: "engineering", stageLabel: "Engineering & Survival", title: "Communication Relay Repair", instructorId: "npc_dir", objective: "Re-align the high-gain dish and verify carrier lock.", minScore: 78, subsystemTested: "COMMS", bonusPerk: "Signal Lock Stability", failureRisk: "Loss of signal holds pad." },
  { id: "wc_19", number: 19, stage: "engineering", stageLabel: "Engineering & Survival", title: "Limited Oxygen Survival Drill", instructorId: "npc_med", objective: "Complete equipment check with 35% reserve remaining.", minScore: 82, subsystemTested: "OXYGEN", bonusPerk: "Survival Reserve +15%", failureRisk: "Depletion triggers medical abort." },
  { id: "wc_20", number: 20, stage: "engineering", stageLabel: "Engineering & Survival", title: "Hazardous Rover Terrain Sim", instructorId: "npc_rob", objective: "Steer the test rover across craters without tipping.", minScore: 78, subsystemTested: "ROBOTICS", bonusPerk: "Rover Handling +12%", failureRisk: "Axle damage requires repair." },
  { id: "wc_21", number: 21, stage: "engineering", stageLabel: "Engineering & Survival", title: "Damaged Equipment Recovery", instructorId: "npc_rob", objective: "Retrieve and secure a loose instrument pod safely.", minScore: 80, subsystemTested: "ROBOTICS", bonusPerk: "Cargo Handling Bonus", failureRisk: "Dropped pod fails drill." },
  { id: "wc_22", number: 22, stage: "engineering", stageLabel: "Engineering & Survival", title: "Resource Management Exercise", instructorId: "npc_cmdr", objective: "Allocate power, fuel, and O2 across a 72-hour sim.", minScore: 82, subsystemTested: "NAVIGATION", bonusPerk: "Resource Planning Bonus", failureRisk: "Shortfall flags mission risk." },

  // Stage 4 — Final Flight Qualification (23-24)
  { id: "wc_23", number: 23, stage: "flight_qual", stageLabel: "Final Flight Qualification", title: "Full Spacecraft Launch Simulation", instructorId: "npc_dir", objective: "Complete T-10 countdown, hold resolution, and stage sep.", minScore: 84, subsystemTested: "ENGINES", bonusPerk: "Launch Captain Badge", failureRisk: "Unresolved hold aborts launch." },
  { id: "wc_24", number: 24, stage: "flight_qual", stageLabel: "Final Flight Qualification", title: "Lunar Landing Simulation & Clearance", instructorId: "npc_cmdr", objective: "Execute powered descent & touchdown within safe slope.", minScore: 85, subsystemTested: "NAVIGATION", bonusPerk: "Full Lunar Flight Clearance", failureRisk: "Hard touchdown denies clearance." },
];

export const FAULT_SCENARIOS_15: FaultScenarioDef[] = [
  { id: "flt_engine_start", code: "WS-E101", title: "Engine Start Failure", subsystem: "ENGINES", severity: "CRITICAL", symptom: "Turbopump #2 RPM lagging 18% behind target.", likelyCause: "Stuck helium purge valve on injector ring.", diagnosticHint: "Inspect propulsion manifold and purge line.", correctiveAction: "Reset purge valve & re-verify chamber pressure", blocksLaunch: true },
  { id: "flt_fuel_pressure", code: "WS-F204", title: "Fuel-System Fault", subsystem: "FUEL", severity: "CRITICAL", symptom: "LOX tank pressure fluctuating ±14 psi.", likelyCause: "Frost buildup on relief regulator.", diagnosticHint: "Check cryo sensor drift on manifold B.", correctiveAction: "Cycle relief heater & bleed excess pressure", blocksLaunch: true },
  { id: "flt_electrical", code: "WS-P309", title: "Electrical Bus Failure", subsystem: "POWER", severity: "CRITICAL", symptom: "Avionics Bus-B offline; backup battery draining.", likelyCause: "Tripped solid-state breaker under load.", diagnosticHint: "Isolate non-essential cabin lights first.", correctiveAction: "Switch to auxiliary bus & reset breaker", blocksLaunch: true },
  { id: "flt_comms_loss", code: "WS-C402", title: "Communication Failure", subsystem: "COMMS", severity: "CAUTION", symptom: "Primary S-band downlink dropping packets.", likelyCause: "Pad gantry reflection or dish misalignment.", diagnosticHint: "Test backup UHF voice loop.", correctiveAction: "Switch carrier to backup high-gain relay", blocksLaunch: false },
  { id: "flt_weather_hold", code: "WS-W501", title: "Weather Hold", subsystem: "WEATHER", severity: "CRITICAL", symptom: "Upper-level shear wind exceeds 32 kt limit.", likelyCause: "Approaching coastal squall cell.", diagnosticHint: "Monitor anemometer trend & updated window.", correctiveAction: "Approve cleared launch window after wind drop", blocksLaunch: true },
  { id: "flt_avionics", code: "WS-A610", title: "Avionics Computer Fault", subsystem: "AVIONICS", severity: "CRITICAL", symptom: "Flight Computer #1 checksum mismatch.", likelyCause: "Corrupted guidance lookup table.", diagnosticHint: "Compare FC-1 against redundant FC-2.", correctiveAction: "Fail over to FC-2 & reload flight plan", blocksLaunch: true },
  { id: "flt_telemetry", code: "WS-T703", title: "Telemetry Anomaly", subsystem: "TELEMETRY", severity: "CAUTION", symptom: "Conflicting core temperature readings.", likelyCause: "Loose instrumentation harness pin.", diagnosticHint: "Cross-check sensor #3 thermal curve.", correctiveAction: "Bypass noisy channel & recalibrate readout", blocksLaunch: false },
  { id: "flt_abort_seq", code: "WS-L808", title: "Launch Sequence Abort", subsystem: "ENGINES", severity: "CRITICAL", symptom: "Pad abort triggered at T-00:04.", likelyCause: "Late ignition confirmation on core booster.", diagnosticHint: "Safe propellant lines before crew egress.", correctiveAction: "Complete safing checklist & re-arm ignition", blocksLaunch: true },
  { id: "flt_stage_sep", code: "WS-S912", title: "Stage Separation Problem", subsystem: "SEPARATION", severity: "CRITICAL", symptom: "Pyro bolt #3 confirmation delayed.", likelyCause: "Cold-soaked umbilical connector.", diagnosticHint: "Inspect interstage telemetry ring.", correctiveAction: "Fire redundant separation charge", blocksLaunch: true },
  { id: "flt_lunar_nav", code: "WS-N115", title: "Lunar Approach Nav Failure", subsystem: "NAVIGATION", severity: "CAUTION", symptom: "Star tracker temporarily blinded by glare.", likelyCause: "Solar angle across baffle aperture.", diagnosticHint: "Switch to IMU dead-reckoning mode.", correctiveAction: "Enable backup optical star lock", blocksLaunch: false },
  { id: "flt_landing_sensor", code: "WS-LD22", title: "Landing System Fault", subsystem: "LANDING", severity: "CRITICAL", symptom: "Radar altimeter reporting erratic bounce.", likelyCause: "Dust plume interference at 40m AGL.", diagnosticHint: "Verify laser rangefinder agreement.", correctiveAction: "Switch guidance to lidar altimeter", blocksLaunch: true },
  { id: "flt_cabin_pressure", code: "WS-O305", title: "Cabin Pressure Leak", subsystem: "PRESSURE", severity: "CRITICAL", symptom: "Cabin psi dropping 0.4 psi/min.", likelyCause: "Foreign lint on hatch O-ring seal.", diagnosticHint: "Check hatch differential gauge.", correctiveAction: "Clean seal, re-latch & repressurise", blocksLaunch: true },
  { id: "flt_thermal", code: "WS-TH44", title: "Thermal Shield Warning", subsystem: "THERMAL", severity: "CAUTION", symptom: "Radiator loop running +12°C warm.", likelyCause: "Partially blocked coolant baffle.", diagnosticHint: "Inspect external radiator louvers.", correctiveAction: "Flush loop & open louver bypass", blocksLaunch: false },
  { id: "flt_rcs_drift", code: "WS-RC58", title: "RCS Thruster Drift", subsystem: "RCS", severity: "CAUTION", symptom: "Yaw axis drifting 0.8°/sec.", likelyCause: "Residual valve weep on quad C.", diagnosticHint: "Isolate thruster quad C.", correctiveAction: "Switch attitude hold to quad A/B", blocksLaunch: false },
  { id: "flt_solar_jam", code: "WS-SL77", title: "Solar Array Jam", subsystem: "SOLAR", severity: "CAUTION", symptom: "Port wing locked at 62% deploy.", likelyCause: "Stiff hinge damper in shade.", diagnosticHint: "Warm hinge actuator via pulse.", correctiveAction: "Run slow-jog deploy sequence", blocksLaunch: false },
];

export const LAUNCH_STAGES_20: LaunchStageDef[] = [
  { step: 1, code: "L01", title: "Arrival at Launch Complex", speakerId: "npc_cmdr", callout: "Pad 39A awaits. Take a breath, Candidate.", interactivePrompt: "Check In at Pad" },
  { step: 2, code: "L02", title: "Final Suit Inspection", speakerId: "npc_med", callout: "O2 pressure green, seals locked, comms clear.", interactivePrompt: "Confirm Suit Seal" },
  { step: 3, code: "L03", title: "Crew Transport Rollout", speakerId: "npc_dir", callout: "Astrovan arriving at the service tower base.", interactivePrompt: "Board Transport" },
  { step: 4, code: "L04", title: "Boarding the Spacecraft", speakerId: "npc_inst", callout: "Step carefully through the white room hatch.", interactivePrompt: "Enter Cabin" },
  { step: 5, code: "L05", title: "Cabin Preparation", speakerId: "npc_ai", callout: "Cabin atmosphere stabilised at 14.7 psi.", interactivePrompt: "Verify Cabin" },
  { step: 6, code: "L06", title: "Seat & Harness Check", speakerId: "npc_med", callout: "Straps locked. Ready for peak G-load.", interactivePrompt: "Lock Harness" },
  { step: 7, code: "L07", title: "Life-Support Confirmation", speakerId: "npc_med", callout: "Scrubbers and coolant loops nominal.", interactivePrompt: "Confirm ECLSS" },
  { step: 8, code: "L08", title: "Communication Checks", speakerId: "npc_dir", callout: "Houston? No — Wildarion Control reads you five by five!", interactivePrompt: "Acknowledge Radio" },
  { step: 9, code: "L09", title: "Mission Control Approval", speakerId: "npc_cmdr", callout: "All stations report GO. Launch authorised!", interactivePrompt: "Accept GO Status" },
  { step: 10, code: "L10", title: "Countdown Initiation", speakerId: "npc_dir", callout: "T-minus 10... 9... internal power transfer.", interactivePrompt: "Start Terminal Count" },
  { step: 11, code: "L11", title: "Hold Resolution Check", speakerId: "npc_eng", callout: "Final helium purge green — no holds active.", interactivePrompt: "Clear Pad Hold" },
  { step: 12, code: "L12", title: "Liftoff & Tower Clear", speakerId: "npc_dir", callout: "Ignition! We have liftoff of Wildarion Lunar One!", interactivePrompt: "Ignite Main Engines" },
  { step: 13, code: "L13", title: "Atmospheric Ascent", speakerId: "npc_ai", callout: "Passing Max-Q. Pitching downrange smoothly.", interactivePrompt: "Throttle Up" },
  { step: 14, code: "L14", title: "Stage Separation", speakerId: "npc_eng", callout: "MECO confirmed. Clean first-stage separation!", interactivePrompt: "Separate Stage 1" },
  { step: 15, code: "L15", title: "Spacecraft Deployment", speakerId: "npc_rob", callout: "Solar arrays deployed at 100% power!", interactivePrompt: "Deploy Arrays" },
  { step: 16, code: "L16", title: "Orbital Operations", speakerId: "npc_ai", callout: "Parking orbit established at 210 km altitude.", interactivePrompt: "Verify Orbit" },
  { step: 17, code: "L17", title: "Trans-Lunar Injection", speakerId: "npc_cmdr", callout: "Earth shrinking behind you. Course set for the Moon!", interactivePrompt: "Fire TLI Burn" },
  { step: 18, code: "L18", title: "Lunar Approach", speakerId: "npc_inst", callout: "South Pole Sector 7 illuminated ahead.", interactivePrompt: "Align Approach" },
  { step: 19, code: "L19", title: "Landing Preparation", speakerId: "npc_ai", callout: "Lidar locked. Descending through 50 metres.", interactivePrompt: "Deploy Legs" },
  { step: 20, code: "L20", title: "Touchdown on the Moon", speakerId: "npc_cmdr", callout: "Contact light! Welcome to the Moon — Paati is waiting!", interactivePrompt: "Step onto Moon 🚀" },
];

export function getAstronautRank(passedCount: number, arrivedOnMoon: boolean): { id: WildarionRankId; title: string } {
  if (arrivedOnMoon) return { id: "lunar_explorer", title: "Lunar Explorer" };
  if (passedCount >= 24) return { id: "lunar_crew", title: "Lunar Mission Crew" };
  if (passedCount >= 18) return { id: "mission_specialist", title: "Mission Specialist" };
  if (passedCount >= 12) return { id: "qualified_astronaut", title: "Qualified Astronaut" };
  if (passedCount >= 6) return { id: "junior_astronaut", title: "Junior Astronaut" };
  return { id: "candidate", title: "Candidate" };
}

/**
 * Strictly blocks launch authorization when critical faults remain unresolved
 * or fewer than 4 core qualification checks have been completed.
 */
export function canAuthorizeLaunch(state: WildarionCareerState): {
  ready: boolean;
  blockingFaults: FaultScenarioDef[];
  passedCount: number;
  requiredMinPassed: number;
  readinessPct: number;
} {
  const blockingFaults = FAULT_SCENARIOS_15.filter(
    (f) => f.blocksLaunch && state.activeFaultIds.includes(f.id)
  );
  const passedCount = state.passedChallengeIds.length;
  const requiredMinPassed = 4; // accessible progression gate; full campaign has 24!
  const readinessPct = Math.round(
    Math.min(
      100,
      (passedCount / QUALIFICATION_CHALLENGES_24.length) * 65 +
        (blockingFaults.length === 0 ? 35 : Math.max(0, 35 - blockingFaults.length * 14))
    )
  );
  return {
    ready: blockingFaults.length === 0 && passedCount >= requiredMinPassed,
    blockingFaults,
    passedCount,
    requiredMinPassed,
    readinessPct,
  };
}
