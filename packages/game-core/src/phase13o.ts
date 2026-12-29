/**
 * PHASE 13O — REAL INDIA WORLD EXPANSION, DR. MITU (REX'S SISTER) & GAUTHAM (PA TO DR. MITU),
 * 7-CHAPTER STORY, 36 DISTINCT REGIONAL BIOME PROFILES & COMPONENT COLLECTION METHODS
 * Pure TypeScript, zero-DOM-dependency core shared by /earth, EarthWorldScene, and Vitest.
 */

import { INDIA_REGIONS_36 } from "./indiaWorld";
import {
  REGIONAL_EXPEDITIONS_36,
  SPACECRAFT_ASSEMBLY_STAGES,
  TOTAL_REQUIRED_COMPONENTS,
  sumCounts,
  type PersistedExpeditionState,
  type SpacecraftComponentId,
} from "./phase13n";

// ============================================================================
// 1. PERMANENT CHARACTER CANON (Dr. Mitu = Rex's sister; Gautham = PA to Dr. Mitu)
// ============================================================================

export const CHARACTER_CANON_13O = {
  rex: {
    id: "rex",
    name: "Rex",
    role: "Main Playable Astronaut Protagonist",
    relationshipNotes: "Brother of Dr. Mitu. Meets LOSH at City School.",
  },
  drMitu: {
    id: "dr_mitu",
    name: "Dr. Mitu",
    role: "Senior Scientist & Spacecraft Programme Director",
    relationshipToRex: "sister" as const, // permanent, strictly non-romantic sibling bond
    romanticInterest: false as const,
    lines: {
      intro: "Rex, you have done a wonderful job. But we still have a long journey ahead. Let's finish building this spacecraft together.",
      encouragement: "I'm proud of you, little brother. Take your time across India — safety first, science second.",
      handoverReady: "All 500 components are verified and logged! Meet me in the assembly hangar — let's build history.",
    },
  },
  gautham: {
    id: "gautham",
    name: "Gautham",
    designation: "Personal Assistant to Dr. Mitu",
    location: "Wildarion Space Headquarters — Gautham's Workstation",
    modelPath: "/models/ec2_craftsman.glb",
    lines: {
      greeting: "Good morning, Rex! Dr. Mitu is waiting for you in the research division.",
      report: "Sir, we have received the latest material collection report from the regional field officers.",
      briefing: "Rex, your sister has asked me to arrange the next spacecraft assembly briefing.",
    },
  },
} as const;

// ============================================================================
// 2. 7-CHAPTER CONNECTED STORY ARC (REX, DR. MITU & GAUTHAM)
// ============================================================================

export interface Phase13OStoryChapter {
  number: 1 | 2 | 3 | 4 | 5 | 6 | 7;
  id: string;
  title: string;
  speaker: "REX" | "DR. MITU" | "GAUTHAM";
  summary: string;
  dialogue: string;
}

export const PHASE13O_STORY_CHAPTERS: Phase13OStoryChapter[] = [
  {
    number: 1,
    id: "o_ch1",
    title: "The Call from Wildarion",
    speaker: "DR. MITU",
    summary: "Rex receives an urgent briefing call from his sister, Dr. Mitu.",
    dialogue: "Rex, come to Wildarion Space Headquarters when you can. Our lunar programme just received launch clearance!",
  },
  {
    number: 2,
    id: "o_ch2",
    title: "The 500-Component Mission",
    speaker: "DR. MITU",
    summary: "Dr. Mitu explains the 500 spacecraft component target across India.",
    dialogue: "Our spacecraft cannot be completed until 500 verified components arrive from all 36 Indian States and Union Territories.",
  },
  {
    number: 3,
    id: "o_ch3",
    title: "Gautham's Briefing",
    speaker: "GAUTHAM",
    summary: "Gautham introduces the regional expedition roster and inventory tracker.",
    dialogue: "Good morning, Rex! Your sister asked me to coordinate all 36 field officers, deliveries, and your assembly schedule.",
  },
  {
    number: 4,
    id: "o_ch4",
    title: "The Indian Expedition",
    speaker: "REX",
    summary: "Rex explores every Indian State & UT to recover verified components.",
    dialogue: "Every region has its own terrain, research depot, and challenge. Time to bring all 500 parts home!",
  },
  {
    number: 5,
    id: "o_ch5",
    title: "Return to Headquarters",
    speaker: "GAUTHAM",
    summary: "Rex hands over verified materials to Gautham and Dr. Mitu.",
    dialogue: "All regional manifests check out! Logging the verified shipment straight into Headquarters Storage.",
  },
  {
    number: 6,
    id: "o_ch6",
    title: "Spacecraft Assembly",
    speaker: "DR. MITU",
    summary: "Rex and Dr. Mitu supervise all seven progressive assembly stages.",
    dialogue: "Frame, hull, propulsion, solar arrays, avionics, life support, and landing gear — let's build it stage by stage!",
  },
  {
    number: 7,
    id: "o_ch7",
    title: "Final Inspection",
    speaker: "DR. MITU",
    summary: "Dr. Mitu, Gautham, and engineering approve final rollout to /campaign.",
    dialogue: "Rex, you did it. Our spacecraft is flight-ready — cleared for Wildarion Launch!",
  },
];

// ============================================================================
// 3. GAUTHAM'S LIVE INTERACTIVE ASSISTANT BRIEFING
// ============================================================================

export interface GauthamBriefing {
  headline: string;
  drMituStatus: string;
  carriedCount: number;
  depositedCount: number;
  consumedCount: number;
  remainingToCollect: number;
  completedRegionsCount: number;
  nextRegionName: string | null;
  nextAssemblyTitle: string | null;
}

export function buildGauthamBriefing(state: PersistedExpeditionState): GauthamBriefing {
  const carried = sumCounts(state.carried);
  const deposited = sumCounts(state.deposited);
  const consumed = sumCounts(state.consumed);
  const collected = carried + deposited + consumed;
  const remaining = Math.max(0, TOTAL_REQUIRED_COMPONENTS - collected);

  const nextExp = REGIONAL_EXPEDITIONS_36.find(
    (r) => !state.completedRegionIds.includes(r.regionId)
  );
  const nextStage = SPACECRAFT_ASSEMBLY_STAGES.find(
    (s) => !state.completedAssemblyStages.includes(s.stage)
  );

  let headline: string = CHARACTER_CANON_13O.gautham.lines.greeting;
  let drMituStatus = "Dr. Mitu is reviewing blueprint telemetry in the Research Division.";
  if (state.spacecraftCompleted) {
    headline = "Final spacecraft inspection approved! Cleared for /campaign launch.";
    drMituStatus = "Dr. Mitu is waiting at the launch rollout bay to congratulate you, Rex.";
  } else if (remaining === 0 && carried > 0) {
    headline = "All 500 components recovered! Hand them over to Dr. Mitu at HQ.";
    drMituStatus = "Dr. Mitu is standing by for the 500-component handover ceremony.";
  } else if (remaining === 0) {
    headline = CHARACTER_CANON_13O.gautham.lines.briefing;
    drMituStatus = `Dr. Mitu is supervising Stage ${nextStage?.stage ?? 7}: ${nextStage?.title ?? "Inspection"}.`;
  } else if (collected > 0) {
    headline = CHARACTER_CANON_13O.gautham.lines.report;
  }

  return {
    headline,
    drMituStatus,
    carriedCount: carried,
    depositedCount: deposited,
    consumedCount: consumed,
    remainingToCollect: remaining,
    completedRegionsCount: state.completedRegionIds.length,
    nextRegionName: nextExp ? nextExp.title.replace(" Spacecraft Recovery", "") : null,
    nextAssemblyTitle: nextStage ? `Stage ${nextStage.stage}: ${nextStage.title}` : null,
  };
}

// ============================================================================
// 4. 36 DISTINCT REGIONAL ENVIRONMENT PROFILES (no generic green crossroads!)
// ============================================================================

export type RegionalTerrainArchetype =
  | "coastal"
  | "mountain"
  | "desert"
  | "backwater"
  | "tea_hills"
  | "high_altitude"
  | "plateau"
  | "river_plains"
  | "island"
  | "urban_heritage";

export interface RegionalEnvProfile {
  regionId: string;
  archetype: RegionalTerrainArchetype;
  skyColor: string;
  fogColor: string;
  groundColor: string;
  accentColor: string;
  architectureNote: string;
}

const REGION_ARCHETYPES: Record<string, RegionalTerrainArchetype> = {
  tn: "urban_heritage", kl: "backwater", rj: "desert", hp: "mountain",
  as: "tea_hills", ga: "coastal", la: "high_altitude", jk: "mountain",
  uk: "mountain", ar: "mountain", sk: "high_altitude", gj: "desert",
  an: "island", ld: "island", py: "coastal", ap: "coastal",
  od: "coastal", wb: "river_plains", br: "river_plains", up: "river_plains",
  pb: "river_plains", hr: "river_plains", dl: "urban_heritage", ch: "urban_heritage",
  mh: "urban_heritage", ka: "plateau", tg: "plateau", mp: "plateau",
  cg: "plateau", jh: "plateau", dn: "coastal", ml: "tea_hills",
  mn: "tea_hills", mz: "tea_hills", nl: "mountain", tr: "river_plains",
};

const ARCHETYPE_PALETTES: Record<
  RegionalTerrainArchetype,
  { skyColor: string; fogColor: string; groundColor: string; accentColor: string; note: string }
> = {
  coastal: { skyColor: "#38bdf8", fogColor: "#bae6fd", groundColor: "#d6b87c", accentColor: "#0284c7", note: "Coastal roads, tropical palms & beach breeze" },
  mountain: { skyColor: "#60a5fa", fogColor: "#dbeafe", groundColor: "#4b6b52", accentColor: "#64748b", note: "Mountain switchbacks, pine ridges & rocky stations" },
  desert: { skyColor: "#fbbf24", fogColor: "#fde68a", groundColor: "#d4a373", accentColor: "#b45309", note: "Arid sandstone dunes, forts & dry scrub" },
  backwater: { skyColor: "#22d3ee", fogColor: "#cffafe", groundColor: "#2e6f40", accentColor: "#0369a1", note: "Lush backwaters, coconut groves & tiled roofs" },
  tea_hills: { skyColor: "#7dd3fc", fogColor: "#e0f2fe", groundColor: "#3a7d44", accentColor: "#14532d", note: "Rolling emerald tea estates & misty valleys" },
  high_altitude: { skyColor: "#3b82f6", fogColor: "#bfdbfe", groundColor: "#9c8f7d", accentColor: "#e2e8f0", note: "High-altitude cold desert peaks & research outposts" },
  plateau: { skyColor: "#67e8f9", fogColor: "#cbd5e1", groundColor: "#7c6a56", accentColor: "#475569", note: "Rocky granite plateaus & forested corridors" },
  river_plains: { skyColor: "#7dd3fc", fogColor: "#e2e8f0", groundColor: "#4d7c47", accentColor: "#0284c7", note: "Fertile river plains, farmland & heritage towns" },
  island: { skyColor: "#06b6d4", fogColor: "#a5f3fc", groundColor: "#e5c88e", accentColor: "#0ea5e9", note: "Coral beaches, turquoise lagoons & palm coves" },
  urban_heritage: { skyColor: "#60a5fa", fogColor: "#dbeafe", groundColor: "#576574", accentColor: "#f59e0b", note: "Bustling Indian avenues, markets & research hubs" },
};

export const REGIONAL_ENVIRONMENT_PROFILES_36: Record<string, RegionalEnvProfile> = Object.fromEntries(
  INDIA_REGIONS_36.map((reg) => {
    const archetype = REGION_ARCHETYPES[reg.id] ?? "plateau";
    const pal = ARCHETYPE_PALETTES[archetype];
    return [
      reg.id,
      {
        regionId: reg.id,
        archetype,
        skyColor: pal.skyColor,
        fogColor: pal.fogColor,
        groundColor: pal.groundColor,
        accentColor: pal.accentColor,
        architectureNote: pal.note,
      },
    ];
  })
);

// ============================================================================
// 5. COMPONENT-SPECIFIC COLLECTION METHODS (12 distinct gameplay methods)
// ============================================================================

export const COLLECTION_METHODS_12: Record<SpacecraftComponentId, string> = {
  alloy_plates: "Industrial storage inspection & hoist recovery",
  titanium_fasteners: "Specialised research-site torque extraction",
  al_li_frames: "Heavy structural bay crane check",
  carbon_panels: "Composite clean-room verification & pack",
  copper_cables: "Electrical-grade coil continuity test",
  solar_modules: "Energy facility irradiance calibration",
  guidance_circuits: "Avionics ESD bench diagnostic scan",
  nav_sensors: "Optical laboratory alignment recovery",
  thermal_tiles: "Heat-shield stress-test inspection",
  life_support_filters: "Environmental station purity check",
  landing_gear: "Hydraulics assembly yard clearance",
  comms_antennas: "High-gain dish frequency lock",
};

// ============================================================================
// 6. WILDARION HEADQUARTERS WALKABLE ROOMS & OPTIONAL INDIA ACTIVITIES
// ============================================================================

export const WILDARION_HQ_ROOMS = [
  "Main Entrance", "Reception", "Security Checkpoint", "Research Division",
  "Dr. Mitu's Office", "Gautham's Workstation", "Engineering Department",
  "Material Inventory Room", "Component Inspection Lab", "Robotics Workshop",
  "Spacecraft Assembly Hangar", "Mission Control Room",
] as const;

export interface OptionalIndiaActivityDef {
  id: string;
  title: string;
  description: string;
  rewardXp: number;
}

export const INDIA_OPTIONAL_ACTIVITIES: OptionalIndiaActivityDef[] = [
  { id: "opt_stranded_van", title: "Help a Stranded Research Van", description: "Deliver a spare battery pack to a stalled Wildarion survey van.", rewardXp: 40 },
  { id: "opt_relay_repair", title: "Repair Regional Relay Station", description: "Restore telemetry alignment at a remote hill relay.", rewardXp: 50 },
  { id: "opt_lost_crate", title: "Recover Lost Survey Crate", description: "Trace a beacon signal to retrieve misrouted field gear.", rewardXp: 45 },
  { id: "opt_landmark_photo", title: "Document Regional Landmark", description: "Photograph a notable regional viewpoint for the Expedition Journal.", rewardXp: 35 },
  { id: "opt_comms_dish", title: "Calibrate Comms Equipment", description: "Re-aim a weather-shifted dish for local researchers.", rewardXp: 55 },
  { id: "opt_timed_delivery", title: "Express Equipment Drop", description: "Complete a short timed drop to a nearby field officer.", rewardXp: 60 },
];
