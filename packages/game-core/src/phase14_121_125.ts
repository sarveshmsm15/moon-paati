/**
 * PHASE 14 — BATCH 25 (PHASES 121–125): ALIEN AUDIO, VEHICLE VOICE, AI NPC, MISSION ASSISTANT & DIALOGUE DB
 * - Phase 121: Alien Audio Language
 * - Phase 122: Vehicle Voice System
 * - Phase 123: Interactive AI NPC Dialogue (canon-safe optional NPCs)
 * - Phase 124: Mission Assistant
 * - Phase 125: Voice and Dialogue Management
 */

export interface AlienAudioPatternDef {
  id: string;
  species: string;
  carrierHz: number;
  pattern: string;
}

export const ALIEN_AUDIO_PATTERNS: AlienAudioPatternDef[] = [
  { id: "al_chime", species: "Lumina Jelly", carrierHz: 528, pattern: "Tri-tone crystalline harmonic" },
  { id: "al_sub", species: "Basalt Golem", carrierHz: 82, pattern: "Sub-bass tectonic pulse" },
  { id: "al_trill", species: "Void Manta", carrierHz: 396, pattern: "Modulated glide trill" },
];

export interface VehicleVoiceAlertDef {
  id: string;
  system: string;
  message: string;
}

export const VEHICLE_VOICE_ALERTS: VehicleVoiceAlertDef[] = [
  { id: "veh_nav", system: "Rover Navigation", message: "Waypoint locked: Shackleton Ice Vein, 180 meters ahead." },
  { id: "veh_slope", system: "Cockpit Warning", message: "Caution: Crater rim incline exceeds 28 degrees." },
  { id: "veh_dock", system: "Engine & Dock", message: "Thrusters nominal. Cleared for Polar Base landing pad." },
];

export const OPTIONAL_AI_NPC_RESPONSES: Record<string, string> = {
  weather: "Optional AI Archivist: 'Lunar dust storms increase electrostatic haze—follow beacon rings.'",
  equipment: "Optional AI Archivist: 'Equip Gold-Foil Shielding before entering amber radiation zones.'",
  canon: "Optional AI Archivist: 'Rex, Dr. Mitu, Gautham, and LOSH are synced on the 500-component launch.'",
};

export interface MissionAssistantTipDef {
  id: string;
  topic: string;
  guidance: string;
}

export const MISSION_ASSISTANT_TIPS: MissionAssistantTipDef[] = [
  { id: "ast_comp", topic: "500-Component Campaign", guidance: "Collect components across 72 sites and return them to Dr. Mitu at HQ." },
  { id: "ast_o2", topic: "Lunar O2 Safety", guidance: "Use O2 Refill Airlocks whenever suit oxygen drops below 35%." },
];

export interface DialogueDbRecord {
  id: string;
  priority: "Critical" | "Mission" | "Ambient";
  localeKey: string;
  cached: boolean;
  fallbackText: string;
}

export const CENTRAL_DIALOGUE_DB: DialogueDbRecord[] = [
  { id: "db_ebn", priority: "Critical", localeKey: "ebn.seismic.alert", cached: true, fallbackText: "Seismic tremor detected in Mare Imbrium." },
  { id: "db_mitu", priority: "Mission", localeKey: "mitu.ice.brief", cached: true, fallbackText: "Shackleton ice readings confirmed." },
  { id: "db_amb", priority: "Ambient", localeKey: "npc.base.chatter", cached: true, fallbackText: "Polar Bio-Dome oxygen nominal." },
];

export interface MoonBatch25State {
  lastAlienAudioId: string | null;
  lastVehicleAlertId: string | null;
  aiNpcReply: string;
  activeAssistantTipId: string | null;
  dbPlaybackCount: number;
}

export function createInitialMoonBatch25State(): MoonBatch25State {
  return {
    lastAlienAudioId: null,
    lastVehicleAlertId: null,
    aiNpcReply: OPTIONAL_AI_NPC_RESPONSES.canon,
    activeAssistantTipId: "ast_comp",
    dbPlaybackCount: 0,
  };
}

export function queryOptionalAiNpc(state: MoonBatch25State, topic: "weather" | "equipment" | "canon"): MoonBatch25State {
  return {
    ...state,
    aiNpcReply: OPTIONAL_AI_NPC_RESPONSES[topic] ?? OPTIONAL_AI_NPC_RESPONSES.canon,
  };
}

export function resolveDialoguePlayback(state: MoonBatch25State, recordId: string) {
  const rec = CENTRAL_DIALOGUE_DB.find((r) => r.id === recordId);
  if (!rec) return { ok: false, text: "", next: state };
  return {
    ok: true,
    record: rec,
    text: rec.fallbackText,
    next: { ...state, dbPlaybackCount: state.dbPlaybackCount + 1 },
  };
}
