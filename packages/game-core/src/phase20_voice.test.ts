import { describe, expect, it } from "vitest";
import {
  VOICE_COMMAND_REGISTRY,
  VoiceDialogueQueue,
  auditVoiceCommandCoverage,
  createDefaultVoiceSettings,
  migrateVoiceSettings,
  resolveVoiceCommandResponse,
} from "./phase20_voice";

const TAMIL_SCRIPT_RE = /[\u0B80-\u0BFF]/;

describe("Phase 20.1: English-Only Central Voice Command Registry, Queue & Coverage Audit", () => {
  it("covers all required command categories with English-only templates and fallback text", () => {
    const audit = auditVoiceCommandCoverage();
    expect(audit.totalCommands).toBeGreaterThanOrEqual(40);
    expect(audit.coveredCommands).toBe(audit.totalCommands);
    expect(audit.missingCategories).toEqual([]);
  });

  it("resolves campaign-accurate English-only responses for every registered command", () => {
    for (const cmd of VOICE_COMMAND_REGISTRY) {
      const en = resolveVoiceCommandResponse(cmd.id, {
        collected: 145,
        deposited: 90,
        assembledStages: 2,
        launchStage: 5,
        locationName: "Chennai Central",
        buildingName: "City School",
        vehicleName: "Wildarion EV",
        eventName: "Adyar Morning Chai Gathering",
        faultName: "Cryo Valve Pressure",
        language: "en",
      });
      expect(en).not.toBeNull();
      expect(en!.text.length).toBeGreaterThan(0);
      expect(TAMIL_SCRIPT_RE.test(en!.text)).toBe(false);
    }

    const extract = resolveVoiceCommandResponse("expedition.complete_extraction", {
      collected: 145,
      language: "en",
    });
    expect(extract?.speakerId).toBe("losh");
    expect(extract?.text).toContain("145 of 500");
  });

  it("enforces priority interruption, duplicate suppression, and last-important recall", () => {
    const q = new VoiceDialogueQueue();
    const t0 = 10000;

    const chatter = resolveVoiceCommandResponse("earth.npc_greet", { npcName: "Suresh" })!;
    const mission = resolveVoiceCommandResponse("expedition.deposit_components", { deposited: 200 })!;
    const critical = resolveVoiceCommandResponse("launch.fault_detected", { faultName: "Bus Voltage" })!;

    expect(q.enqueue(mission, t0).action).toBe("speak_now");
    expect(q.enqueue(mission, t0 + 500).action).toBe("suppressed");
    expect(q.enqueue(chatter, t0 + 600).action).toBe("queued");
    expect(
      q.enqueue(resolveVoiceCommandResponse("earth.npc_greet", { npcName: "Lakshmi" })!, t0 + 700).action
    ).toBe("suppressed");

    const critRes = q.enqueue(critical, t0 + 800);
    expect(critRes.action).toBe("speak_now");
    expect(critRes.interruptCurrent).toBe(true);
    expect(q.getLastImportantAnnouncement()?.commandId).toBe("launch.fault_detected");
  });

  it("migrates legacy settings cleanly and enforces English-only language", () => {
    const def = createDefaultVoiceSettings();
    expect(def.voiceFeedbackEnabled).toBe(true);
    expect(def.subtitlesEnabled).toBe(true);
    expect(def.language).toBe("en");

    const migrated = migrateVoiceSettings({
      voiceFeedbackEnabled: false,
      subtitlesEnabled: true,
      ambientMuted: true,
      language: "ta",
      masterVoiceVolume: 1.8,
      dialogueSpeed: 2.0,
    });
    expect(migrated.voiceFeedbackEnabled).toBe(false);
    expect(migrated.ambientMuted).toBe(true);
    expect(migrated.language).toBe("en");
    expect(migrated.masterVoiceVolume).toBe(1);
    expect(migrated.dialogueSpeed).toBe(1.25);
  });
});
