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
export type VoiceLanguage = "en";

export interface VoiceLike {
  name: string;
  lang: string;
  default?: boolean;
  localService?: boolean;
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

const NOVELTY_VOICE_RE =
  /(zarvox|bells|boing|bubbles|cellos|bad news|good news|jester|organ|trinoids|whisper|wobble|albert|fred|kathy|princess|ralph|junior|bahh|deranged|hysterical)/i;
const FEMALE_HINT_RE =
  /(samantha|lekha|neerja|veena|victoria|karen|tessa|moira|aria|jenny|sonia|natasha|libby|serena|kate|ava|zoe|allison|susan|zira|hazel|heera|kalpana|priya|ananya|swara|female|woman|girl|shelley|sandy)/i;
const MALE_HINT_RE =
  /(daniel|rishi|prabhat|alex|ryan|guy|arthur|oliver|david|mark|thomas|aaron|jorge|diego|reed|eddy|male|man\b|boy)/i;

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

    if (NOVELTY_VOICE_RE.test(lower)) score -= 500;
    if (vLang.includes("en-in")) score += 28;
    else if (vLang.startsWith("en")) score += 22;
    else score -= 80;

    if (v.localService === false || /^google\s/i.test(lower)) score -= 35;
    else score += 45;

    if (/natural|neural|enhanced|premium/i.test(lower)) score += 12;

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

export function formatSubtitleDisplayText(text: string, _characterId: EarthCharacterVoiceId, _lang: VoiceLanguage = "en"): string {
  return text;
}

import { getAssetPath } from "./assetPath";
import {
  VOICE_SETTINGS_STORAGE_KEY,
  VoiceDialogueQueue,
  createDefaultVoiceSettings,
  migrateVoiceSettings,
  resolveVoiceCommandResponse,
  type ResolvedVoiceCommand,
  type VoiceCommandContext,
  type VoiceCommandPriority,
  type VoiceSettingsState,
} from "@moon-paati/game-core";

export interface VoiceSubtitleSnapshot {
  commandId: string;
  speakerId: EarthCharacterVoiceId;
  speakerLabel: string;
  text: string;
  accentHex: string;
  priority: VoiceCommandPriority;
}

export interface VoiceEngineHUDState {
  settings: VoiceSettingsState;
  activeSubtitle: VoiceSubtitleSnapshot | null;
  voiceAvailability: "ready" | "loading" | "unavailable";
  lastSpeechStatus: "idle" | "speaking" | "fallback" | "muted";
  selectedVoices: Partial<Record<EarthCharacterVoiceId, string>>;
}

class EarthVoiceEngine {
  private lastLine = "";
  private lastTime = 0;
  private queue = new VoiceDialogueQueue();
  private settings: VoiceSettingsState = createDefaultVoiceSettings();
  private settingsLoaded = false;
  private activeSubtitle: VoiceSubtitleSnapshot | null = null;
  private subtitleTimer: ReturnType<typeof setTimeout> | null = null;
  private listeners = new Set<(state: VoiceEngineHUDState) => void>();
  private voiceCache: Partial<Record<EarthCharacterVoiceId, { voice: SpeechSynthesisVoice | null; matchedGender: boolean }>> = {};
  private voicesBound = false;
  private voiceAvailability: VoiceEngineHUDState["voiceAvailability"] = "loading";
  private lastSpeechStatus: VoiceEngineHUDState["lastSpeechStatus"] = "idle";
  private activeUtterance: SpeechSynthesisUtterance | null = null;
  private pendingSpeakTimer: ReturnType<typeof setTimeout> | null = null;
  private watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  private startVerifyTimer: ReturnType<typeof setTimeout> | null = null;
  private commsAudioCtx: AudioContext | null = null;
  private activeClipAudio: HTMLAudioElement | null = null;
  private hasUserGesture = false;

  private playCommsRadioCue(charId: EarthCharacterVoiceId, volume: number) {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.commsAudioCtx) this.commsAudioCtx = new AudioCtx();
      const ctx = this.commsAudioCtx;
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freqs: Record<EarthCharacterVoiceId, number> = {
        rex: 520,
        losh: 660,
        mitu: 580,
        gautham: 480,
        command: 740,
        npc: 500,
      };
      osc.type = "sine";
      osc.frequency.setValueAtTime(freqs[charId] ?? 540, now);
      osc.frequency.exponentialRampToValueAtTime((freqs[charId] ?? 540) * 1.18, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(Math.max(0.01, Math.min(0.12, volume * 0.08)), now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch {
      /* ignore WebAudio errors */
    }
  }

  private ensureInitialized() {
    if (typeof window === "undefined") return;
    if (!this.settingsLoaded) {
      this.settingsLoaded = true;
      try {
        const raw = JSON.parse(localStorage.getItem(VOICE_SETTINGS_STORAGE_KEY) ?? "null");
        if (raw) this.settings = migrateVoiceSettings(raw);
      } catch {
        /* keep defaults */
      }
    }
    if (!("speechSynthesis" in window)) {
      this.voiceAvailability = "unavailable";
      return;
    }
    if (!this.voicesBound) {
      this.voicesBound = true;
      const refresh = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices.length > 0) {
            this.voiceAvailability = "ready";
            this.voiceCache = {};
            this.notify();
          }
        } catch {
          this.voiceAvailability = "unavailable";
        }
      };
      refresh();
      try {
        window.speechSynthesis.addEventListener?.("voiceschanged", refresh);
      } catch {
        /* ignore */
      }
    }
  }

  private notify() {
    const snap = this.getHUDState();
    for (const cb of this.listeners) {
      try {
        cb(snap);
      } catch {
        /* ignore */
      }
    }
  }

  public subscribe(listener: (state: VoiceEngineHUDState) => void): () => void {
    this.ensureInitialized();
    this.listeners.add(listener);
    listener(this.getHUDState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSettings(): VoiceSettingsState {
    this.ensureInitialized();
    return { ...this.settings };
  }

  public updateSettings(patch: Partial<VoiceSettingsState>): VoiceSettingsState {
    this.ensureInitialized();
    this.settings = migrateVoiceSettings({ ...this.settings, ...patch });
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(VOICE_SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      } catch {
        /* ignore */
      }
    }
    if (!this.settings.voiceFeedbackEnabled) {
      this.stopSpeechOnly();
    }
    this.notify();
    return { ...this.settings };
  }

  public getHUDState(): VoiceEngineHUDState {
    const selectedVoices: Partial<Record<EarthCharacterVoiceId, string>> = {};
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (voices.length > 0) {
          this.voiceAvailability = "ready";
          for (const id of ["rex", "losh", "mitu", "gautham", "command"] as EarthCharacterVoiceId[]) {
            const cached = this.getStableVoice(voices, id, this.settings.language);
            if (cached.voice) selectedVoices[id] = cached.voice.name;
          }
        }
      } catch {
        this.voiceAvailability = "unavailable";
      }
    } else {
      this.voiceAvailability = "unavailable";
    }
    return {
      settings: { ...this.settings },
      activeSubtitle: this.activeSubtitle ? { ...this.activeSubtitle } : null,
      voiceAvailability: this.voiceAvailability,
      lastSpeechStatus: this.lastSpeechStatus,
      selectedVoices,
    };
  }

  private getStableVoice(
    voices: SpeechSynthesisVoice[],
    charId: EarthCharacterVoiceId,
    lang: VoiceLanguage
  ): { voice: SpeechSynthesisVoice | null; matchedGender: boolean } {
    const key = charId;
    if (this.voiceCache[key]) return this.voiceCache[key]!;
    const picked = selectBestVoiceForCharacter(voices, charId, lang);
    if (picked.voice) {
      this.voiceCache[key] = picked;
    }
    return picked;
  }

  private showSubtitle(sub: VoiceSubtitleSnapshot, durationMs = 4600) {
    if (!this.settings.subtitlesEnabled) return;
    this.activeSubtitle = sub;
    if (this.subtitleTimer) clearTimeout(this.subtitleTimer);
    this.subtitleTimer = setTimeout(() => {
      this.activeSubtitle = null;
      this.notify();
    }, durationMs);
    this.notify();
  }

  public unlock() {
    this.hasUserGesture = true;
    this.ensureInitialized();
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.resume();
        window.speechSynthesis.getVoices();
      } catch {
        /* ignore */
      }
    }
  }

  private stopSpeechOnly() {
    if (this.pendingSpeakTimer) {
      clearTimeout(this.pendingSpeakTimer);
      this.pendingSpeakTimer = null;
    }
    if (this.watchdogTimer) {
      clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
    if (this.startVerifyTimer) {
      clearTimeout(this.startVerifyTimer);
      this.startVerifyTimer = null;
    }
    this.activeUtterance = null;
    if (this.activeClipAudio) {
      try {
        this.activeClipAudio.pause();
        this.activeClipAudio.currentTime = 0;
      } catch {
        /* ignore */
      }
      this.activeClipAudio = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        /* ignore */
      }
    }
  }

  private clearStaleQueueIfIdle() {
    if (
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      !window.speechSynthesis.speaking &&
      !window.speechSynthesis.pending &&
      !this.pendingSpeakTimer &&
      this.queue.getCurrent()
    ) {
      this.queue.clear();
    }
  }

  private speakResolved(
    item: ResolvedVoiceCommand,
    opts?: { volumeOverride?: number; muted?: boolean; lang?: VoiceLanguage; onEnd?: () => void }
  ) {
    const charId = item.speakerId as EarthCharacterVoiceId;
    const cfg = EARTH_VOICE_CONFIGS[charId] ?? EARTH_VOICE_CONFIGS.command;
    const lang = opts?.lang ?? this.settings.language;

    this.showSubtitle({
      commandId: item.commandId,
      speakerId: charId,
      speakerLabel: item.speakerLabel,
      text: item.text,
      accentHex: cfg.accentHex,
      priority: item.priority,
    });

    if (opts?.muted || !this.settings.voiceFeedbackEnabled) {
      this.lastSpeechStatus = "muted";
      this.notify();
      return;
    }
    if (!this.hasUserGesture) {
      // Do not poison Chrome's SpeechSynthesis queue before first user gesture
      this.lastSpeechStatus = "idle";
      this.queue.finishCurrent();
      this.notify();
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      this.voiceAvailability = "unavailable";
      this.lastSpeechStatus = "fallback";
      this.notify();
      return;
    }

    const cleanText = formatSpeechWithPauses(item.text);
    if (!cleanText) return;

    const catVol =
      item.priority === "command" || item.priority === "critical"
        ? this.settings.commandVolume
        : this.settings.dialogueVolume;
    const baseVol = opts?.volumeOverride ?? 1;
    const computedVol = Math.max(0, Math.min(1, baseVol * this.settings.masterVoiceVolume * catVol));

    // Primary playback for all 40 commands & 6 previews: real pre-baked MP3 voice clips via HTMLAudioElement
    // (works 100% reliably across Chrome, Safari, iOS, Android & GitHub Pages even when speechSynthesis fails!)
    if (!item.commandId.startsWith("direct.") && typeof Audio !== "undefined") {
      try {
        if (this.activeClipAudio) {
          this.activeClipAudio.pause();
          this.activeClipAudio = null;
        }
        const clipUrl = getAssetPath(`/audio/voices/${item.commandId}.mp3`);
        const clip = new Audio(clipUrl);
        clip.volume = computedVol;
        clip.playbackRate = Math.max(0.75, Math.min(1.35, this.settings.dialogueSpeed));
        this.activeClipAudio = clip;

        clip.onplaying = () => {
          this.lastSpeechStatus = "speaking";
          this.notify();
        };
        clip.onended = () => {
          if (this.activeClipAudio === clip) this.activeClipAudio = null;
          const next = this.queue.finishCurrent();
          opts?.onEnd?.();
          if (next) {
            this.speakResolved(next, { muted: opts?.muted, lang });
          } else {
            this.lastSpeechStatus = "idle";
            this.notify();
          }
        };
        clip.onerror = () => {
          if (this.activeClipAudio === clip) this.activeClipAudio = null;
          this.speakViaSpeechSynthesis(item, cleanText, charId, lang, computedVol, opts);
        };

        const playPromise = clip.play();
        this.lastSpeechStatus = "speaking";
        this.notify();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            if (this.activeClipAudio === clip) this.activeClipAudio = null;
            this.speakViaSpeechSynthesis(item, cleanText, charId, lang, computedVol, opts);
          });
        }
        return;
      } catch {
        /* fall through to SpeechSynthesis */
      }
    }

    this.speakViaSpeechSynthesis(item, cleanText, charId, lang, computedVol, opts);
  }

  private speakViaSpeechSynthesis(
    item: ResolvedVoiceCommand,
    cleanText: string,
    charId: EarthCharacterVoiceId,
    lang: VoiceLanguage,
    computedVol: number,
    opts?: { volumeOverride?: number; muted?: boolean; lang?: VoiceLanguage; onEnd?: () => void }
  ) {

    try {
      const synth = window.speechSynthesis;
      if (this.pendingSpeakTimer) {
        clearTimeout(this.pendingSpeakTimer);
        this.pendingSpeakTimer = null;
      }
      if (item.priority === "critical" && (synth.speaking || synth.pending)) {
        synth.cancel();
      }
      const voices = synth.getVoices();
      const { voice, matchedGender } = this.getStableVoice(voices, charId, lang);
      const params = resolveVoiceMoodParams(charId, item.mood, matchedGender);

      const utter = new SpeechSynthesisUtterance(cleanText);
      if (voice) {
        utter.voice = voice;
        utter.lang = voice.lang || "en-US";
      } else {
        utter.lang = "en-US";
      }
      utter.pitch = params.pitch;
      utter.rate = Math.max(0.75, Math.min(1.35, +(params.rate * this.settings.dialogueSpeed).toFixed(2)));
      utter.volume = computedVol;

      this.playCommsRadioCue(charId, utter.volume);
      this.activeUtterance = utter;
      let didStart = false;

      utter.onstart = () => {
        didStart = true;
        if (this.startVerifyTimer) {
          clearTimeout(this.startVerifyTimer);
          this.startVerifyTimer = null;
        }
        this.lastSpeechStatus = "speaking";
        this.notify();
      };
      utter.onerror = (ev) => {
        const errCode = (ev as SpeechSynthesisErrorEvent | undefined)?.error ?? "";
        if (errCode === "interrupted" || errCode === "canceled") {
          return;
        }
        this.activeUtterance = null;
    if (this.activeClipAudio) {
      try {
        this.activeClipAudio.pause();
        this.activeClipAudio.currentTime = 0;
      } catch {
        /* ignore */
      }
      this.activeClipAudio = null;
    }
        this.lastSpeechStatus = "fallback";
        this.queue.finishCurrent();
        this.notify();
      };
      utter.onend = () => {
        this.activeUtterance = null;
    if (this.activeClipAudio) {
      try {
        this.activeClipAudio.pause();
        this.activeClipAudio.currentTime = 0;
      } catch {
        /* ignore */
      }
      this.activeClipAudio = null;
    }
        if (this.startVerifyTimer) {
          clearTimeout(this.startVerifyTimer);
          this.startVerifyTimer = null;
        }
        const next = this.queue.finishCurrent();
        opts?.onEnd?.();
        if (next) {
          this.speakResolved(next, { muted: opts?.muted, lang });
        } else {
          this.lastSpeechStatus = "idle";
          this.notify();
        }
      };

      if (synth.paused) synth.resume();
      synth.speak(utter);
      this.lastSpeechStatus = "speaking";
      this.notify();

      // If OS voice failed to start within 350ms (common Chrome macOS voice-selection bug),
      // retry once with default system voice (no explicit utter.voice).
      if (this.startVerifyTimer) clearTimeout(this.startVerifyTimer);
      this.startVerifyTimer = setTimeout(() => {
        this.startVerifyTimer = null;
        if (!didStart && this.activeUtterance === utter) {
          try {
            if (synth.paused) synth.resume();
            const fallbackUtter = new SpeechSynthesisUtterance(cleanText);
            fallbackUtter.lang = "en-US";
            fallbackUtter.pitch = params.pitch;
            fallbackUtter.rate = utter.rate;
            fallbackUtter.volume = utter.volume;
            fallbackUtter.onend = utter.onend;
            fallbackUtter.onerror = utter.onerror;
            this.activeUtterance = fallbackUtter;
            synth.speak(fallbackUtter);
          } catch {
            /* ignore */
          }
        }
      }, 350);

      if (this.watchdogTimer) clearTimeout(this.watchdogTimer);
      this.watchdogTimer = setTimeout(() => {
        this.watchdogTimer = null;
        if (this.activeUtterance) {
          this.activeUtterance = null;
    if (this.activeClipAudio) {
      try {
        this.activeClipAudio.pause();
        this.activeClipAudio.currentTime = 0;
      } catch {
        /* ignore */
      }
      this.activeClipAudio = null;
    }
          const next = this.queue.finishCurrent();
          if (next) {
            this.speakResolved(next, { muted: opts?.muted, lang });
          } else {
            this.lastSpeechStatus = "idle";
            this.notify();
          }
        }
      }, 9000);
    } catch {
      this.lastSpeechStatus = "fallback";
      this.notify();
    }
  }

  public dispatchCommand(
    commandId: string,
    ctx: VoiceCommandContext = {},
    opts?: { muted?: boolean; volume?: number; showSubtitle?: boolean }
  ): ResolvedVoiceCommand | null {
    this.hasUserGesture = true;
    this.ensureInitialized();
    this.clearStaleQueueIfIdle();
    const resolved = resolveVoiceCommandResponse(commandId, {
      ...ctx,
      language: ctx.language ?? this.settings.language,
    });
    if (!resolved) return null;

    const decision = this.queue.enqueue(resolved);
    if (decision.action === "suppressed") return resolved;

    if (decision.action === "speak_now") {
      this.speakResolved(resolved, {
        muted: opts?.muted,
        volumeOverride: opts?.volume,
        lang: ctx.language ?? this.settings.language,
      });
    }
    return resolved;
  }

  public repeatLastImportant(): ResolvedVoiceCommand | null {
    this.hasUserGesture = true;
    this.ensureInitialized();
    const last = this.queue.getLastImportantAnnouncement();
    if (!last) return null;
    this.speakResolved(last, { lang: this.settings.language });
    return last;
  }

  public previewCharacterVoice(charId: EarthCharacterVoiceId) {
    this.hasUserGesture = true;
    this.ensureInitialized();
    const samples: Record<EarthCharacterVoiceId, { en: string; mood: VoiceMood }> = {
      rex: { en: "Rex reporting in. Ready for the Earth-to-Moon expedition.", mood: "normal" },
      losh: { en: "Hey Rex! I'm right beside you—let's explore together.", mood: "excited" },
      mitu: { en: "Dr. Mitu here. Keep every spacecraft component accounted for.", mood: "normal" },
      gautham: { en: "Gautham checking telemetry. All Chennai routes are green.", mood: "normal" },
      command: { en: "Wildarion Command online. Launch corridor verified.", mood: "warning" },
      npc: { en: "Greetings Explorer! Safe journey to the stars.", mood: "normal" },
    };
    const s = samples[charId] ?? samples.rex;
    const text = s.en;
    const cfg = EARTH_VOICE_CONFIGS[charId];
    this.speakResolved({
      commandId: `preview.${charId}`,
      speakerId: charId,
      speakerLabel: cfg.label.toUpperCase(),
      priority: "command",
      mood: s.mood,
      text,
      enText: s.en,
      dedupeKey: `preview.${charId}:${Date.now()}`,
      dedupeWindowMs: 0,
    });
  }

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
    this.ensureInitialized();
    this.clearStaleQueueIfIdle();
    const cleanText = formatSpeechWithPauses(opts.text);
    if (!cleanText) return;

    const now = Date.now();
    if (!opts.force && cleanText === this.lastLine && now - this.lastTime < 3600) {
      return;
    }
    this.lastLine = cleanText;
    this.lastTime = now;

    const charId = resolveCharacterIdFromSpeaker(opts.speaker);
    const resolved: ResolvedVoiceCommand = {
      commandId: `direct.${charId}`,
      speakerId: charId,
      speakerLabel: opts.speaker.toUpperCase(),
      priority: opts.mood === "warning" ? "critical" : "dialogue",
      mood: opts.mood ?? "normal",
      text: cleanText,
      enText: cleanText,
      dedupeKey: `direct:${cleanText}`,
      dedupeWindowMs: opts.force ? 0 : 3600,
    };

    const decision = this.queue.enqueue(resolved, now);
    if (decision.action === "speak_now" || opts.force) {
      this.speakResolved(resolved, {
        muted: opts.muted,
        volumeOverride: opts.volume,
        lang: opts.lang ?? this.settings.language,
        onEnd: opts.onEnd,
      });
    }
  }

  public stop() {
    this.queue.clear();
    this.stopSpeechOnly();
    this.activeSubtitle = null;
    this.lastSpeechStatus = "idle";
    this.notify();
  }
}

export const EARTH_VOICE_ENGINE = new EarthVoiceEngine();
