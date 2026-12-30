/**
 * PHASE 14 — BATCH 22 (PHASES 106–110): LOCALISATION, SUBTITLES, LIP SYNC, CONTEXTUAL REACTIONS & BREATHING AUDIO
 * - Phase 106: Regional Language Support (English, Tamil, Hindi)
 * - Phase 107: Subtitle System
 * - Phase 108: Dialogue Lip Sync
 * - Phase 109: Contextual Rex Reactions (cooldown-guarded)
 * - Phase 110: Breathing and Effort Audio
 */

export type SupportedDialogueLang = "en" | "ta" | "hi";
export type SubtitleSizePreset = "Standard" | "Large" | "High Contrast";
export type ExertionLevel = "Resting" | "Jogging" | "Low-O2 Exertion";

export interface LocalizedDialogueEntry {
  id: string;
  speaker: string;
  en: string;
  ta: string;
  hi: string;
}

export const LOCALIZED_DIALOGUE_BANK: LocalizedDialogueEntry[] = [
  {
    id: "loc_greeting",
    speaker: "Dr. Mitu",
    en: "Welcome to Lunar Polar Base, Rex. All sensors are nominal.",
    ta: "சந்திர துருவ தளத்திற்கு வரவேற்கிறோம், ரெக்ஸ். அனைத்து சென்சார்களும் சீராக உள்ளன.",
    hi: "चंद्र ध्रुवीय बेस में स्वागत है, रेक्स। सभी सेंसर सामान्य हैं।",
  },
  {
    id: "loc_storm",
    speaker: "Rex",
    en: "Electrostatic dust rising—switching helmet visor to amber filter.",
    ta: "மின்னியல் தூசி உயர்கிறது—ஹெல்மெட் வைசரை ஆம்பர் வடிகட்டிக்கு மாற்றுகிறேன்.",
    hi: "धूल का तूफान बढ़ रहा है—हेलमेट वाइज़र को एम्बर फ़िल्टर पर स्विच कर रहा हूँ।",
  },
];

export interface ContextualReactionDef {
  trigger: "Danger" | "Discovery" | "Dust Storm" | "Mission Progress";
  line: string;
}

export const REX_CONTEXTUAL_REACTIONS: ContextualReactionDef[] = [
  { trigger: "Danger", line: "Hostile movement ahead—checking shield charge!" },
  { trigger: "Discovery", line: "Incredible! Logging this lunar anomaly for Dr. Mitu." },
  { trigger: "Dust Storm", line: "Visibility dropping in the regolith gust. Staying on beacon." },
  { trigger: "Mission Progress", line: "Objective locked. One step closer to full launch readiness!" },
];

export interface MoonBatch22State {
  language: SupportedDialogueLang;
  subtitlesEnabled: boolean;
  subtitleSize: SubtitleSizePreset;
  lipSyncActive: boolean;
  lastReactionTrigger: string | null;
  reactionCount: number;
  exertionLevel: ExertionLevel;
}

export function createInitialMoonBatch22State(): MoonBatch22State {
  return {
    language: "en",
    subtitlesEnabled: true,
    subtitleSize: "Standard",
    lipSyncActive: true,
    lastReactionTrigger: null,
    reactionCount: 0,
    exertionLevel: "Resting",
  };
}

export function getLocalizedText(entryId: string, lang: SupportedDialogueLang): string {
  const entry = LOCALIZED_DIALOGUE_BANK.find((e) => e.id === entryId);
  if (!entry) return "";
  return entry[lang] || entry.en;
}

export function computeLipSyncWeight(elapsedSec: number, speaking: boolean): number {
  if (!speaking) return 0;
  return Number((0.5 + 0.5 * Math.sin(elapsedSec * 14)).toFixed(3));
}

export function triggerContextualReaction(
  state: MoonBatch22State,
  trigger: ContextualReactionDef["trigger"]
) {
  if (state.lastReactionTrigger === trigger) {
    // Anti-repetition cooldown guard
    return { ok: false, reaction: null, next: state };
  }
  const reaction = REX_CONTEXTUAL_REACTIONS.find((r) => r.trigger === trigger) ?? null;
  return {
    ok: Boolean(reaction),
    reaction,
    next: {
      ...state,
      lastReactionTrigger: trigger,
      reactionCount: state.reactionCount + 1,
    },
  };
}
