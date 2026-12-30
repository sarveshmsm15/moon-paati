/**
 * PHASE 14 — BATCH 24 (PHASES 116–120): NPC RECOGNITION, COMPANION ASSIST, FRIENDSHIP, EXPRESSIONS & ENV VOICE
 * - Phase 116: NPC Recognition
 * - Phase 117: Companion Assistance
 * - Phase 118: Friendship Missions
 * - Phase 119: Facial Expression System
 * - Phase 120: Environmental Voice Reactions
 */

export type RecognitionRank = "Newcomer" | "Vanguard Explorer" | "Lunar Hero";

export const RECOGNITION_GREETINGS: Record<RecognitionRank, string> = {
  Newcomer: "Engineer: 'Welcome aboard, Rex. Let us know if you need directions.'",
  "Vanguard Explorer": "Engineer: 'Good to see you, Rex—word of your crater surveys reached HQ!'",
  "Lunar Hero": "Engineer: 'Commander Rex! The whole polar base salutes your expedition!'",
};

export interface CompanionAssistDef {
  id: string;
  companionName: string;
  abilityName: string;
  colorHex: string;
}

export const COMPANION_ASSIST_PROFILES: CompanionAssistDef[] = [
  { id: "comp_mitu", companionName: "Dr. Mitu", abilityName: "Sensor Drone Overclock (+25% Scan)", colorHex: "#2DD4BF" },
  { id: "comp_gautham", companionName: "Gautham", abilityName: "Orbital Supply Drop (+2 Rations)", colorHex: "#F59E0B" },
  { id: "comp_losh", companionName: "LOSH", abilityName: "Starlight Morale Boost (+15% O2 Recovery)", colorHex: "#F472B6" },
];

export interface FriendshipMissionDef {
  id: string;
  title: string;
  character: string;
  storyNote: string;
}

export const FRIENDSHIP_MISSIONS: FriendshipMissionDef[] = [
  { id: "fr_mitu", title: "Chai Under the Bio-Dome", character: "Dr. Mitu", storyNote: "Rex & Dr. Mitu reminisce about building model rockets in Chennai." },
  { id: "fr_gautham", title: "Gautham's Checklist Trophy", character: "Gautham", storyNote: "Celebrate 100% zero-defect logistics across all 7 stages." },
  { id: "fr_losh", title: "City School Sketchbook", character: "LOSH", storyNote: "LOSH shares drawings from the day you first met at City School." },
];

export type FacialExpressionPreset = "Neutral" | "Warm Smile" | "Focused" | "Awe" | "Alert";

export const FACIAL_EXPRESSION_PRESETS: FacialExpressionPreset[] = [
  "Neutral",
  "Warm Smile",
  "Focused",
  "Awe",
  "Alert",
];

export interface EnvVoiceReactionDef {
  id: string;
  condition: string;
  line: string;
}

export const ENV_VOICE_REACTIONS: EnvVoiceReactionDef[] = [
  { id: "env_dust", condition: "Lunar Dust Storm", line: "LOSH: 'Electrostatic haze is thick—stay close to the beacon, Rex!'" },
  { id: "env_ruin", condition: "Alien Monolith", line: "Dr. Mitu: 'Look at those geometric carvings—older than any Earth pyramid!'" },
  { id: "env_rad", condition: "Radiation Zone", line: "Gautham: 'Geiger telemetry spiking. Gold-foil suit shielding advised.'" },
];

export interface MoonBatch24State {
  recognitionRank: RecognitionRank;
  activeCompanionId: string;
  completedFriendshipIds: string[];
  expression: FacialExpressionPreset;
  lastEnvReactionId: string | null;
  bondXp: number;
}

export function createInitialMoonBatch24State(): MoonBatch24State {
  return {
    recognitionRank: "Vanguard Explorer",
    activeCompanionId: "comp_mitu",
    completedFriendshipIds: [],
    expression: "Warm Smile",
    lastEnvReactionId: null,
    bondXp: 0,
  };
}

export function completeFriendshipMission(state: MoonBatch24State, missionId: string) {
  const m = FRIENDSHIP_MISSIONS.find((x) => x.id === missionId);
  if (!m || state.completedFriendshipIds.includes(missionId)) return { ok: false, next: state };
  return {
    ok: true,
    mission: m,
    next: {
      ...state,
      completedFriendshipIds: [...state.completedFriendshipIds, missionId],
      bondXp: state.bondXp + 150,
    },
  };
}
