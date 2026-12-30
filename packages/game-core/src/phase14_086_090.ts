/**
 * PHASE 14 — BATCH 18 (PHASES 086–090): SECRET RESEARCH, LOST ASTRONAUTS, ANCIENT ARC, TIMED & MULTI-REGION
 * - Phase 086: Secret Research Story
 * - Phase 087: Lost Astronaut Campaign
 * - Phase 088: Ancient Alien Investigation
 * - Phase 089: Time-Sensitive Missions (optional, no penalty)
 * - Phase 090: Multi-Region Campaigns (connecting Indian States/UTs)
 */

export interface SecretResearchDef {
  id: string;
  title: string;
  facility: string;
  finding: string;
}

export const SECRET_RESEARCH_FILES: SecretResearchDef[] = [
  { id: "sec_obsidian", title: "Project Obsidian Vault", facility: "Sub-Surface Bunker 07", finding: "Zero-point silicate shielding formula" },
  { id: "sec_resonance", title: "Lunar Core Dossier", facility: "Polar Deep Lab", finding: "Harmonic wave matches Earth coastal nodes" },
];

export interface LostAstronautDef {
  id: string;
  name: string;
  lastSignal: string;
  pos: [number, number, number];
}

export const LOST_ASTRONAUT_LOGS: LostAstronautDef[] = [
  { id: "lost_dev", name: "Commander Dev", lastSignal: "Mare Crisium Beacon", pos: [152, 0, -26] },
  { id: "lost_ananya", name: "Specialist Ananya", lastSignal: "South Rim Escape Pod", pos: [-154, 0, 26] },
];

export interface AncientArcStepDef {
  id: string;
  title: string;
  synthesis: string;
}

export const ANCIENT_INVESTIGATION_ARCS: AncientArcStepDef[] = [
  { id: "arc_monolith", title: "Monolith & Glyph Cross-Ref", synthesis: "Linked Imbrium glyphs to Polar Spire" },
  { id: "arc_astrolabe", title: "Astrolabe Stellar Lock", synthesis: "Mapped ancient orbital transit corridor" },
];

export interface TimedChallengeDef {
  id: string;
  name: string;
  deadlineSec: number;
  optionalNote: string;
}

export const TIMED_OPTIONAL_CHALLENGES: TimedChallengeDef[] = [
  { id: "tim_flare", name: "Solar Flare Relay Sprint", deadlineSec: 90, optionalNote: "Optional timed bonus — zero penalty if skipped" },
  { id: "tim_valve", name: "Cryo-Valve Stabilization", deadlineSec: 75, optionalNote: "Optional timed bonus — zero penalty if skipped" },
];

export interface MultiRegionCampaignDef {
  id: string;
  title: string;
  regions: string[];
  objective: string;
}

export const MULTI_REGION_CAMPAIGNS: MultiRegionCampaignDef[] = [
  {
    id: "mr_south",
    title: "Southern Aerospace Corridor",
    regions: ["Tamil Nadu", "Kerala", "Karnataka"],
    objective: "Collect precision avionics & coastal telemetry",
  },
  {
    id: "mr_north",
    title: "Himalayan High-Altitude Relay",
    regions: ["Delhi", "Uttarakhand", "Ladakh"],
    objective: "Calibrate deep-space dish & cryo-coolant",
  },
];

export interface MoonBatch18State {
  decryptedFileIds: string[];
  recoveredAstronautIds: string[];
  synthesizedArcIds: string[];
  completedTimedIds: string[];
  completedMultiRegionIds: string[];
  campaignProgressXp: number;
}

export function createInitialMoonBatch18State(): MoonBatch18State {
  return {
    decryptedFileIds: [],
    recoveredAstronautIds: [],
    synthesizedArcIds: [],
    completedTimedIds: [],
    completedMultiRegionIds: [],
    campaignProgressXp: 0,
  };
}

export function decryptSecretFile(state: MoonBatch18State, fileId: string) {
  const f = SECRET_RESEARCH_FILES.find((x) => x.id === fileId);
  if (!f || state.decryptedFileIds.includes(fileId)) return { ok: false, next: state };
  return {
    ok: true,
    file: f,
    next: { ...state, decryptedFileIds: [...state.decryptedFileIds, fileId], campaignProgressXp: state.campaignProgressXp + 150 },
  };
}

export function recoverLostAstronaut(state: MoonBatch18State, astroId: string) {
  const a = LOST_ASTRONAUT_LOGS.find((x) => x.id === astroId);
  if (!a || state.recoveredAstronautIds.includes(astroId)) return { ok: false, next: state };
  return {
    ok: true,
    astronaut: a,
    next: { ...state, recoveredAstronautIds: [...state.recoveredAstronautIds, astroId], campaignProgressXp: state.campaignProgressXp + 200 },
  };
}

export function synthesizeAlienArc(state: MoonBatch18State, arcId: string) {
  const arc = ANCIENT_INVESTIGATION_ARCS.find((x) => x.id === arcId);
  if (!arc || state.synthesizedArcIds.includes(arcId)) return { ok: false, next: state };
  return {
    ok: true,
    arc,
    next: { ...state, synthesizedArcIds: [...state.synthesizedArcIds, arcId], campaignProgressXp: state.campaignProgressXp + 160 },
  };
}

export function completeTimedChallenge(state: MoonBatch18State, challengeId: string) {
  const ch = TIMED_OPTIONAL_CHALLENGES.find((x) => x.id === challengeId);
  if (!ch || state.completedTimedIds.includes(challengeId)) return { ok: false, next: state };
  return {
    ok: true,
    challenge: ch,
    next: { ...state, completedTimedIds: [...state.completedTimedIds, challengeId], campaignProgressXp: state.campaignProgressXp + 140 },
  };
}

export function completeMultiRegionCampaign(state: MoonBatch18State, campaignId: string) {
  const mr = MULTI_REGION_CAMPAIGNS.find((x) => x.id === campaignId);
  if (!mr || state.completedMultiRegionIds.includes(campaignId)) return { ok: false, next: state };
  return {
    ok: true,
    campaign: mr,
    next: { ...state, completedMultiRegionIds: [...state.completedMultiRegionIds, campaignId], campaignProgressXp: state.campaignProgressXp + 240 },
  };
}
