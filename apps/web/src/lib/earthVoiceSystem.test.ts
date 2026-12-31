import { describe, expect, it } from "vitest";
import {
  formatSpeechWithPauses,
  resolveCharacterIdFromSpeaker,
  resolveVoiceMoodParams,
  selectBestVoiceForCharacter,
  type VoiceLike,
} from "./earthVoiceSystem";

const SAMPLE_VOICES: VoiceLike[] = [
  { name: "Daniel (English (United Kingdom))", lang: "en-GB", default: true },
  { name: "Rishi", lang: "en-IN" },
  { name: "Samantha", lang: "en-US" },
  { name: "Veena", lang: "en-IN" },
  { name: "Prabhat Neural", lang: "en-IN" },
  { name: "Neerja Online (Natural)", lang: "en-IN" },
];

describe("Phase 15 earthVoiceSystem", () => {
  it("selects genuine female voice for LOSH and Dr. Mitu, male voice for Rex and Gautham", () => {
    const loshPick = selectBestVoiceForCharacter(SAMPLE_VOICES, "losh");
    expect(loshPick.matchedGender).toBe(true);
    expect(["Samantha", "Neerja Online (Natural)"]).toContain(loshPick.voice?.name);

    const mituPick = selectBestVoiceForCharacter(SAMPLE_VOICES, "mitu");
    expect(mituPick.matchedGender).toBe(true);
    expect(["Veena", "Neerja Online (Natural)", "Samantha"]).toContain(mituPick.voice?.name);

    const rexPick = selectBestVoiceForCharacter(SAMPLE_VOICES, "rex");
    expect(rexPick.voice?.name).toMatch(/Daniel|Rishi/);

    const gauthamPick = selectBestVoiceForCharacter(SAMPLE_VOICES, "gautham");
    expect(gauthamPick.voice?.name).toMatch(/Prabhat|Rishi|Daniel/);
  });

  it("maps speaker labels accurately and differentiates emotional delivery", () => {
    expect(resolveCharacterIdFromSpeaker("LOSH")).toBe("losh");
    expect(resolveCharacterIdFromSpeaker("DR. MITU • SPACEPORT")).toBe("mitu");
    expect(resolveCharacterIdFromSpeaker("GAUTHAM (PA)")).toBe("gautham");
    expect(resolveCharacterIdFromSpeaker("REX & LOSH")).toBe("rex");

    const normalLosh = resolveVoiceMoodParams("losh", "normal", true);
    const excitedLosh = resolveVoiceMoodParams("losh", "excited", true);
    const emotionalLosh = resolveVoiceMoodParams("losh", "emotional", true);
    expect(excitedLosh.rate).toBeGreaterThan(normalLosh.rate);
    expect(emotionalLosh.rate).toBeLessThan(normalLosh.rate);

    expect(formatSpeechWithPauses("Buckle up — Wildarion HQ • Sector 7")).toBe(
      "Buckle up, Wildarion HQ, Sector 7"
    );
  });
});
