/**
 * PHASE 14 — BATCH 20 (PHASES 096–100): CINEMATICS, PREP LOADOUT, REPLAY ARCHIVE, SECRET ENDINGS & POST-CAMPAIGN
 * - Phase 096: Cinematic Conversations
 * - Phase 097: Mission Preparation
 * - Phase 098: Replayable Missions
 * - Phase 099: Secret Story Endings
 * - Phase 100: Post-Campaign Story
 */

export interface CinematicSceneDef {
  id: string;
  title: string;
  speaker: string;
  cameraFraming: "Close-Up" | "Two-Shot" | "Orbital Pan";
  expression: string;
}

export const CINEMATIC_SCENES: CinematicSceneDef[] = [
  { id: "cin_mitu", title: "Dr. Mitu Lab Briefing", speaker: "Dr. Mitu", cameraFraming: "Close-Up", expression: "Focused Determination" },
  { id: "cin_losh", title: "LOSH Observatory Star-Talk", speaker: "LOSH", cameraFraming: "Two-Shot", expression: "Warm & Hopeful" },
  { id: "cin_gautham", title: "Gautham Launch Readiness", speaker: "Gautham", cameraFraming: "Orbital Pan", expression: "Crisp Precision" },
];

export interface LoadoutOptionDef {
  slot: "suit" | "tool" | "vehicle";
  options: string[];
}

export const MISSION_LOADOUT_OPTIONS: LoadoutOptionDef[] = [
  { slot: "suit", options: ["MK-IV Vanguard", "Gold-Foil Rad Suit", "Zero-G Thruster Rig"] },
  { slot: "tool", options: ["Pulse Scanner", "Stasis Bio-Pod", "Acoustic Pacifier"] },
  { slot: "vehicle", options: ["Wildarion Scout Mk-II", "Titanium Cargo Hauler", "Cryo-Polar Explorer"] },
];

export interface ReplayMissionDef {
  id: string;
  name: string;
  optionalChallenge: string;
}

export const REPLAYABLE_MISSION_ARCHIVE: ReplayMissionDef[] = [
  { id: "rep_hq", name: "Chennai HQ Launch Prep", optionalChallenge: "Zero Damage Taken" },
  { id: "rep_shackleton", name: "Shackleton Crater Descent", optionalChallenge: "Complete Under 30% O2" },
  { id: "rep_boss", name: "Cryo-Matriarch Showdown", optionalChallenge: "Stagger Boss via Hazards" },
];

export interface SecretEndingDef {
  id: string;
  title: string;
  requirement: string;
}

export const SECRET_ENDINGS: SecretEndingDef[] = [
  { id: "end_covenant", title: "Starlight Covenant", requirement: "100% Alien Glyph Translation + Symbiotic Bloom" },
  { id: "end_proxima", title: "Proxima Vanguard Signal", requirement: "All Deep-Space Towers Aligned + Mystery Solved" },
];

export interface PostCampaignChapterDef {
  id: string;
  title: string;
  summary: string;
}

export const POST_CAMPAIGN_CHAPTERS: PostCampaignChapterDef[] = [
  { id: "post_helios", title: "Chapter 9: Outer Helios Relay", summary: "Rex and Dr. Mitu establish the first trans-lunar deep-space relay." },
  { id: "post_proxima", title: "Chapter 10: Proxima Echo Horizon", summary: "Follow the decoded ancient signal beyond Earth-Moon orbit." },
];

export interface MoonBatch20State {
  watchedCinematicIds: string[];
  loadout: { suit: string; tool: string; vehicle: string };
  replayedMissionIds: string[];
  unlockedEndingIds: string[];
  completedPostCampaignIds: string[];
  endgameXp: number;
}

export function createInitialMoonBatch20State(): MoonBatch20State {
  return {
    watchedCinematicIds: [],
    loadout: {
      suit: "MK-IV Vanguard",
      tool: "Pulse Scanner",
      vehicle: "Wildarion Scout Mk-II",
    },
    replayedMissionIds: [],
    unlockedEndingIds: [],
    completedPostCampaignIds: [],
    endgameXp: 0,
  };
}

export function playCinematicScene(state: MoonBatch20State, sceneId: string) {
  const sc = CINEMATIC_SCENES.find((s) => s.id === sceneId);
  if (!sc) return { ok: false, next: state };
  const already = state.watchedCinematicIds.includes(sceneId);
  return {
    ok: true,
    scene: sc,
    next: {
      ...state,
      watchedCinematicIds: already ? state.watchedCinematicIds : [...state.watchedCinematicIds, sceneId],
      endgameXp: state.endgameXp + (already ? 0 : 80),
    },
  };
}

export function selectLoadoutItem(state: MoonBatch20State, slot: "suit" | "tool" | "vehicle", value: string): MoonBatch20State {
  return { ...state, loadout: { ...state.loadout, [slot]: value } };
}

export function replayArchivedMission(state: MoonBatch20State, missionId: string) {
  const m = REPLAYABLE_MISSION_ARCHIVE.find((x) => x.id === missionId);
  if (!m) return { ok: false, next: state };
  const already = state.replayedMissionIds.includes(missionId);
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      replayedMissionIds: already ? state.replayedMissionIds : [...state.replayedMissionIds, missionId],
      endgameXp: state.endgameXp + 150,
    },
  };
}

export function unlockSecretEnding(state: MoonBatch20State, endingId: string) {
  const end = SECRET_ENDINGS.find((e) => e.id === endingId);
  if (!end || state.unlockedEndingIds.includes(endingId)) return { ok: false, next: state };
  return {
    ok: true,
    ending: end,
    next: {
      ...state,
      unlockedEndingIds: [...state.unlockedEndingIds, endingId],
      endgameXp: state.endgameXp + 350,
    },
  };
}

export function advancePostCampaign(state: MoonBatch20State, chapterId: string) {
  const ch = POST_CAMPAIGN_CHAPTERS.find((c) => c.id === chapterId);
  if (!ch || state.completedPostCampaignIds.includes(chapterId)) return { ok: false, next: state };
  return {
    ok: true,
    chapter: ch,
    next: {
      ...state,
      completedPostCampaignIds: [...state.completedPostCampaignIds, chapterId],
      endgameXp: state.endgameXp + 400,
    },
  };
}
