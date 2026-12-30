/**
 * PHASE 14 — BATCH 21 (PHASES 101–105): REX, DR. MITU, GAUTHAM, LOSH & NPC VOICE SYSTEMS
 * - Phase 101: Rex Full Voice System
 * - Phase 102: Dr. Mitu Voice System
 * - Phase 103: Gautham Voice System
 * - Phase 104: LOSH Voice System
 * - Phase 105: NPC Voice Library
 */

export interface VoiceIdentityProfile {
  speakerId: "rex" | "mitu" | "gautham" | "losh" | "npc";
  displayName: string;
  timbre: string;
  pitch: number;
  rate: number;
  accentColor: string;
}

export interface VoiceDialogueLine {
  id: string;
  speakerId: "rex" | "mitu" | "gautham" | "losh" | "npc";
  speakerName: string;
  context: string;
  text: string;
}

export const VOICE_IDENTITY_PROFILES: Record<"rex" | "mitu" | "gautham" | "losh", VoiceIdentityProfile> = {
  rex: { speakerId: "rex", displayName: "Rex", timbre: "Confident Astronaut Lead", pitch: 0.96, rate: 1.02, accentColor: "#38BDF8" },
  mitu: { speakerId: "mitu", displayName: "Dr. Mitu", timbre: "Warm Chief Scientist", pitch: 1.12, rate: 0.98, accentColor: "#2DD4BF" },
  gautham: { speakerId: "gautham", displayName: "Gautham", timbre: "Crisp Operations PA", pitch: 0.92, rate: 1.08, accentColor: "#F59E0B" },
  losh: { speakerId: "losh", displayName: "LOSH", timbre: "Gentle Starlight Ally", pitch: 1.18, rate: 0.95, accentColor: "#F472B6" },
};

export const CHARACTER_VOICE_LINES: VoiceDialogueLine[] = [
  { id: "v_rex_1", speakerId: "rex", speakerName: "Rex", context: "Exploration Reaction", text: "Lunar horizon looks clear. Engaging rover telemetry." },
  { id: "v_rex_2", speakerId: "rex", speakerName: "Rex", context: "Mission Brief", text: "Every component gets us closer to bringing Moon Paati's dream home." },
  { id: "v_mitu_1", speakerId: "mitu", speakerName: "Dr. Mitu", context: "Scientific Briefing", text: "Rex, the Shackleton isotope readings confirm sub-surface water ice." },
  { id: "v_mitu_2", speakerId: "mitu", speakerName: "Dr. Mitu", context: "Mission Comms", text: "Keep your suit seals checked—solar radiation spikes at ridge crest." },
  { id: "v_gautham_1", speakerId: "gautham", speakerName: "Gautham", context: "Operations Update", text: "Supply manifest synced. Wildarion HQ has cleared Stage 7 assembly." },
  { id: "v_gautham_2", speakerId: "gautham", speakerName: "Gautham", context: "Scheduling", text: "Polar convoy departs in ten. Battery packs are topped off." },
  { id: "v_losh_1", speakerId: "losh", speakerName: "LOSH", context: "Story Progression", text: "From City School to the stars—I knew you would make it here, Rex." },
  { id: "v_losh_2", speakerId: "losh", speakerName: "LOSH", context: "Observatory Chat", text: "Look at Earthrise over the crater rim. Stay safe out there." },
];

export const NPC_VOICE_LIBRARY: VoiceDialogueLine[] = [
  { id: "npc_tech", speakerId: "npc", speakerName: "HQ Flight Technician", context: "Launch Pad", text: "Thruster gimbal calibrated and green across all seven stages." },
  { id: "npc_botanist", speakerId: "npc", speakerName: "Polar Bio-Dome Botanist", context: "Bio-Dome", text: "Hydroponic oxygen output is holding steady at ninety-eight percent." },
  { id: "npc_astro", speakerId: "npc", speakerName: "Observatory Researcher", context: "Observatory", text: "Deep-space pulsar carrier locked on Taurus sector." },
  { id: "npc_dock", speakerId: "npc", speakerName: "Orbital Dock Controller", context: "Landing Pad", text: "Cleared for lunar rover deployment on Bay Two." },
];

export interface MoonBatch21State {
  activeSpeakerId: "rex" | "mitu" | "gautham" | "losh" | "npc" | null;
  lastLineId: string | null;
  playedLineIds: string[];
  voiceMuted: boolean;
}

export function createInitialMoonBatch21State(): MoonBatch21State {
  return {
    activeSpeakerId: null,
    lastLineId: null,
    playedLineIds: [],
    voiceMuted: false,
  };
}

export function triggerVoiceCue(state: MoonBatch21State, lineId: string) {
  const line = [...CHARACTER_VOICE_LINES, ...NPC_VOICE_LIBRARY].find((l) => l.id === lineId);
  if (!line) return { ok: false, next: state };
  const already = state.playedLineIds.includes(lineId);
  return {
    ok: true,
    line,
    next: {
      ...state,
      activeSpeakerId: line.speakerId,
      lastLineId: line.id,
      playedLineIds: already ? state.playedLineIds : [...state.playedLineIds, lineId],
    },
  };
}

export function toggleVoiceMute(state: MoonBatch21State): MoonBatch21State {
  return { ...state, voiceMuted: !state.voiceMuted };
}
