/**
 * PHASE 14 — BATCH 23 (PHASES 111–115): COMBAT VOICE, MITU RADIO, EMERGENCY NET, DYNAMIC NPC & ROUTINES
 * - Phase 111: Combat Voice Reactions
 * - Phase 112: Dr. Mitu Radio Communication
 * - Phase 113: Emergency Broadcast Network
 * - Phase 114: Dynamic NPC Conversations
 * - Phase 115: NPC Daily Routines
 */

export interface CombatVoiceCueDef {
  id: string;
  category: "Warning Call" | "Damage Reaction" | "Recovery";
  line: string;
}

export const COMBAT_VOICE_CUES: CombatVoiceCueDef[] = [
  { id: "cmb_warn", category: "Warning Call", line: "Incoming stalker flank on your three o'clock!" },
  { id: "cmb_dmg", category: "Damage Reaction", line: "Suit integrity took a hit—rerouting shield power!" },
  { id: "cmb_rec", category: "Recovery", line: "Shields stabilized. Back in the fight!" },
];

export interface MituRadioTransmissionDef {
  id: string;
  title: string;
  signalStrengthPct: number;
  line: string;
}

export const MITU_RADIO_TRANSMISSIONS: MituRadioTransmissionDef[] = [
  { id: "rad_lock", title: "Orbital Signal Lock", signalStrengthPct: 98, line: "Dr. Mitu: 'Crystal clear, Rex. Telemetry looks solid.'" },
  { id: "rad_static", title: "Solar Flare Static", signalStrengthPct: 42, line: "Dr. Mitu: 'Signal breaking up—*ksshh*—watch the ridge!'" },
];

export interface EmergencyBroadcastDef {
  id: string;
  code: string;
  sector: string;
  message: string;
}

export const EMERGENCY_BROADCASTS: EmergencyBroadcastDef[] = [
  { id: "ebn_seismic", code: "EBN-01", sector: "Mare Imbrium", message: "Seismic tremor detected. Secure rovers immediately." },
  { id: "ebn_distress", code: "EBN-04", sector: "South Rim", message: "Automated distress pulse from Surveyor Pod 4." },
];

export type RoutinePeriod = "Morning" | "Afternoon" | "Night";

export interface NpcRoutineEntry {
  npcName: string;
  Morning: string;
  Afternoon: string;
  Night: string;
}

export const NPC_DAILY_SCHEDULES: NpcRoutineEntry[] = [
  { npcName: "Dr. Kavya Rao", Morning: "Bio-Dome Hydroponics", Afternoon: "Isotope Lab Analysis", Night: "Crew Quarters Rest" },
  { npcName: "Eng. Vikram", Morning: "Rover Bay Checkup", Afternoon: "Solar Array Maintenance", Night: "Telemetry Watch" },
  { npcName: "Gautham", Morning: "Wildarion HQ Briefing", Afternoon: "Manifest Dispatch", Night: "Orbital Comms Log" },
];

export function getDynamicNpcLine(location: "Polar Base" | "Observatory", period: RoutinePeriod): string {
  if (location === "Observatory") {
    return period === "Night"
      ? "Observatory Researcher: 'Starlight clarity is peak right now, Rex!'"
      : "Observatory Researcher: 'Calibrating solar filters for daytime pulsar sweeps.'";
  }
  return period === "Night"
    ? "Base Engineer: 'Night shift running fusion core diagnostics.'"
    : "Base Engineer: 'Day shift rover convoys are rolling out!'";
}

export interface MoonBatch23State {
  lastCombatCueId: string | null;
  activeRadioId: string | null;
  activeBroadcastId: string | null;
  routinePeriod: RoutinePeriod;
  commsCount: number;
}

export function createInitialMoonBatch23State(): MoonBatch23State {
  return {
    lastCombatCueId: null,
    activeRadioId: null,
    activeBroadcastId: null,
    routinePeriod: "Morning",
    commsCount: 0,
  };
}

export function triggerCombatVoice(state: MoonBatch23State, cueId: string) {
  const cue = COMBAT_VOICE_CUES.find((c) => c.id === cueId);
  if (!cue) return { ok: false, next: state };
  return { ok: true, cue, next: { ...state, lastCombatCueId: cueId, commsCount: state.commsCount + 1 } };
}

export function tuneMituRadio(state: MoonBatch23State, radioId: string) {
  const rad = MITU_RADIO_TRANSMISSIONS.find((r) => r.id === radioId);
  if (!rad) return { ok: false, next: state };
  return { ok: true, radio: rad, next: { ...state, activeRadioId: radioId, commsCount: state.commsCount + 1 } };
}

export function broadcastEmergencyAlert(state: MoonBatch23State, broadcastId: string) {
  const b = EMERGENCY_BROADCASTS.find((e) => e.id === broadcastId);
  if (!b) return { ok: false, next: state };
  return { ok: true, broadcast: b, next: { ...state, activeBroadcastId: broadcastId, commsCount: state.commsCount + 1 } };
}
