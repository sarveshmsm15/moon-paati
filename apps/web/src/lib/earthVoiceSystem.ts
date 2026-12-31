/**
 * PHASE 15 — Natural Character Voice & Bilingual Subtitle System
 * - Selects genuine female SpeechSynthesis voices for LOSH & Dr. Mitu when available
 *   (instead of pitch-shifting a default male voice alone).
 * - Prevents overlapping/duplicated voices, honours mute/volume, and supports
 *   expressive delivery modes ("normal" | "excited" | "driving" | "warning" | "emotional")
 *   plus English & Tamil-assisted subtitle localization.
 */

export type EarthCharacterVoiceId = "rex" | "losh" | "mitu" | "gautham" | "command" | "npc";
export type VoiceMood = "normal" | "excited" | "driving" | "warning" | "emotional";
export type VoiceLanguage = "en" | "ta";

export interface VoiceLike {
  name: string;
  lang: string;
  default?: boolean;
}

export interface CharacterVoiceConfig {
  id: EarthCharacterVoiceId;
  label: string;
  gender: "female" | "male";
  basePitch: number;
  baseRate: number;
  accentHex: string;
  preferredNames: string[];
}

export const EARTH_VOICE_CONFIGS: Record<EarthCharacterVoiceId, CharacterVoiceConfig> = {
  losh: {
    id: "losh",
    label: "LOSH",
    gender: "female",
    basePitch: 1.06,
    baseRate: 0.98,
    accentHex: "#F472B6",
    preferredNames: [
      "samantha",
      "lekha",
      "neerja",
      "ava",
      "zoe",
      "aria",
      "jenny",
      "sonia",
      "google uk english female",
      "google us english",
      "karen",
      "tessa",
      "moira",
      "zira",
    ],
  },
  mitu: {
    id: "mitu",
    label: "Dr. Mitu",
    gender: "female",
    basePitch: 1.0,
    baseRate: 0.95,
    accentHex: "#38BDF8",
    preferredNames: [
      "veena",
      "victoria",
      "karen",
      "sonia",
      "neerja",
      "libby",
      "serena",
      "kate",
      "google uk english female",
      "samantha",
      "zira",
    ],
  },
  rex: {
    id: "rex",
    label: "Rex",
    gender: "male",
    basePitch: 0.96,
    baseRate: 1.02,
    accentHex: "#7DD3FC",
    preferredNames: [
      "daniel",
      "rishi",
      "alex",
      "ryan",
      "guy",
      "arthur",
      "google uk english male",
      "oliver",
      "david",
      "thomas",
    ],
  },
  gautham: {
    id: "gautham",
    label: "Gautham",
    gender: "male",
    basePitch: 0.92,
    baseRate: 1.06,
    accentHex: "#FBBF24",
    preferredNames: [
      "prabhat",
      "rishi",
      "arthur",
      "mark",
      "guy",
      "google uk english male",
      "daniel",
      "david",
    ],
  },
  command: {
    id: "command",
    label: "Wildarion Command",
    gender: "male",
    basePitch: 0.88,
    baseRate: 0.96,
    accentHex: "#34D399",
    preferredNames: ["arthur", "daniel", "mark", "google uk english male", "david"],
  },
  npc: {
    id: "npc",
    label: "Chennai Citizen",
    gender: "female",
    basePitch: 1.02,
    baseRate: 1.0,
    accentHex: "#CBD5E1",
    preferredNames: ["lekha", "veena", "samantha", "karen", "rishi"],
  },
};

const FEMALE_HINT_RE =
  /(samantha|lekha|neerja|veena|victoria|karen|tessa|moira|aria|jenny|sonia|natasha|libby|serena|kate|ava|zoe|allison|susan|zira|hazel|heera|kalpana|priya|ananya|swara|female|woman|girl|shelley|sandy)/i;
const MALE_HINT_RE =
  /(daniel|rishi|prabhat|alex|ryan|guy|arthur|oliver|david|mark|thomas|fred|aaron|jorge|diego|reed|eddy|grandpa|male|man\b|boy)/i;

export function resolveCharacterIdFromSpeaker(speaker: string): EarthCharacterVoiceId {
  const up = speaker.toUpperCase();
  if (up.includes("LOSH") && !up.startsWith("REX &")) return "losh";
  if (up.includes("MITU")) return "mitu";
  if (up.includes("GAUTHAM")) return "gautham";
  if (up.includes("COMMAND") || up.includes("WILDARION")) return "command";
  if (up.includes("REX")) return "rex";
  return "npc";
}

export function selectBestVoiceForCharacter<T extends VoiceLike>(
  voices: T[],
  characterId: EarthCharacterVoiceId,
  lang: VoiceLanguage = "en"
): { voice: T | null; matchedGender: boolean } {
  if (!voices || voices.length === 0) return { voice: null, matchedGender: false };

  const cfg = EARTH_VOICE_CONFIGS[characterId];
  const scoreVoice = (v: T): number => {
    const lower = v.name.toLowerCase();
    const vLang = (v.lang || "").toLowerCase();
    let score = 0;

    if (lang === "ta" && vLang.startsWith("ta")) score += 60;
    else if (vLang.includes("en-in")) score += 28;
    else if (vLang.startsWith("en")) score += 22;

    if (/natural|neural|online|enhanced|premium|google/i.test(lower)) score += 16;

    const prefIdx = cfg.preferredNames.findIndex((p) => lower.includes(p));
    if (prefIdx >= 0) {
      score += 80 - prefIdx * 3;
    }

    const looksFemale = FEMALE_HINT_RE.test(lower);
    const looksMale = MALE_HINT_RE.test(lower) && !looksFemale;
    if (cfg.gender === "female") {
      if (looksFemale) score += 100;
      else if (looksMale) score -= 120;
    } else {
      if (looksMale) score += 90;
      else if (looksFemale) score -= 90;
    }

    return score;
  };

  let best: T | null = null;
  let bestScore = -9999;
  for (const v of voices) {
    const sc = scoreVoice(v);
    if (sc > bestScore) {
      bestScore = sc;
      best = v;
    }
  }

  const matchedGender =
    best !== null &&
    (cfg.gender === "female"
      ? FEMALE_HINT_RE.test(best.name) ||
        cfg.preferredNames.some((p) => best!.name.toLowerCase().includes(p))
      : MALE_HINT_RE.test(best.name));

  return { voice: best, matchedGender };
}

export function resolveVoiceMoodParams(
  characterId: EarthCharacterVoiceId,
  mood: VoiceMood,
  matchedRealGender: boolean
): { pitch: number; rate: number } {
  const cfg = EARTH_VOICE_CONFIGS[characterId];
  let pitch = cfg.basePitch;
  let rate = cfg.baseRate;

  // Gentle fallback pitch boost ONLY when the OS returned a non-female fallback for a female character
  if (cfg.gender === "female" && !matchedRealGender) {
    pitch = characterId === "losh" ? 1.24 : 1.15;
  }

  switch (mood) {
    case "excited":
      pitch += 0.05;
      rate += 0.06;
      break;
    case "driving":
      pitch += 0.02;
      rate += 0.04;
      break;
    case "warning":
      pitch -= 0.03;
      rate += 0.03;
      break;
    case "emotional":
      pitch -= 0.02;
      rate -= 0.08;
      break;
    default:
      break;
  }

  return {
    pitch: Math.max(0.75, Math.min(1.45, +pitch.toFixed(2))),
    rate: Math.max(0.8, Math.min(1.25, +rate.toFixed(2))),
  };
}

export function formatSpeechWithPauses(raw: string): string {
  return raw
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*•\s*/g, ", ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

const TAMIL_PREFIX_GREETINGS: Partial<Record<EarthCharacterVoiceId, string>> = {
  losh: "வணக்கம் ரெக்ஸ் — ",
  mitu: "ரெக்ஸ், கவனம் — ",
  gautham: "மிஷன் அப்டேட் — ",
  rex: "",
};

export function formatSubtitleDisplayText(text: string, characterId: EarthCharacterVoiceId, lang: VoiceLanguage): string {
  if (lang === "ta") {
    const prefix = TAMIL_PREFIX_GREETINGS[characterId] ?? "";
    return `${prefix}${text}`;
  }
  return text;
}

class EarthVoiceEngine {
  private lastLine = "";
  private lastTime = 0;

  public speak(opts: {
    speaker: string;
    text: string;
    mood?: VoiceMood;
    lang?: VoiceLanguage;
    muted?: boolean;
    volume?: number;
    force?: boolean;
    onEnd?: () => void;
  }) {
    if (opts.muted || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    const cleanText = formatSpeechWithPauses(opts.text);
    if (!cleanText) return;

    const now = Date.now();
    if (!opts.force && cleanText === this.lastLine && now - this.lastTime < 3600) {
      return;
    }
    this.lastLine = cleanText;
    this.lastTime = now;

    try {
      const synth = window.speechSynthesis;
      synth.cancel();

      const charId = resolveCharacterIdFromSpeaker(opts.speaker);
      const voices = synth.getVoices();
      const { voice, matchedGender } = selectBestVoiceForCharacter(
        voices,
        charId,
        opts.lang ?? "en"
      );
      const params = resolveVoiceMoodParams(charId, opts.mood ?? "normal", matchedGender);

      const utter = new SpeechSynthesisUtterance(cleanText);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "en-IN";
      } else {
        utter.lang = "en-IN";
      }
      utter.pitch = params.pitch;
      utter.rate = params.rate;
      utter.volume = Math.max(0, Math.min(1, opts.volume ?? 0.9));
      if (opts.onEnd) {
        utter.onend = () => opts.onEnd?.();
      }
      synth.speak(utter);
    } catch {
      // Ignore pre-gesture browser SpeechSynthesis restrictions
    }
  }

  public stop() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const EARTH_VOICE_ENGINE = new EarthVoiceEngine();
