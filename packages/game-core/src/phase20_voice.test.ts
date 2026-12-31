import { describe, expect, it } from "vitest";
import {
  VOICE_COMMAND_REGISTRY,
  VoiceDialogueQueue,
  auditVoiceCommandCoverage,
  createDefaultVoiceSettings,
  migrateVoiceSettings,
  resolveVoiceCommandResponse,
} from "./phase20_voice";

describe("Phase 20: Central Voice Command Registry, Queue & Coverage Audit", () => {
  it("covers all required command categories with EN, TA, and fallback text", () => {
    const audit = auditVoiceCommandCoverage();
    expect(audit.totalCommands).toBeGreaterThanOrEqual(30);
    expect(audit.coveredCommands).toBe(audit.totalCommands);
    expect(audit.missingCategories).toEqual([]);
  });

  it("resolves campaign-accurate EN and TA responses for every registered command", () => {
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
      const ta = resolveVoiceCommandResponse(cmd.id, {
        collected: 145,
        deposited: 90,
        language: "ta",
      });
      expect(en).not.toBeNull();
      expect(ta).not.toBeNull();
      expect(en!.text.length).toBeGreaterThan(0);
      expect(ta!.text.length).toBeGreaterThan(0);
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
    // Duplicate within dedupe window is suppressed
    expect(q.enqueue(mission, t0 + 500).action).toBe("suppressed");
    // Lower priority chatter queues behind mission
    expect(q.enqueue(chatter, t0 + 600).action).toBe("queued");
    // Second chatter is suppressed while chatter already queued
    expect(
      q.enqueue(resolveVoiceCommandResponse("earth.npc_greet", { npcName: "Lakshmi" })!, t0 + 700).action
    ).toBe("suppressed");
    // Critical fault interrupts immediately
    const critRes = q.enqueue(critical, t0 + 800);
    expect(critRes.action).toBe("speak_now");
    expect(critRes.interruptCurrent).toBe(true);
    expect(q.getLastImportantAnnouncement()?.commandId).toBe("launch.fault_detected");
  });

  it("migrates and clamps persistent voice settings cleanly", () => {
    const def = createDefaultVoiceSettings();
    expect(def.voiceFeedbackEnabled).toBe(true);
    expect(def.subtitlesEnabled).toBe(true);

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
    expect(migrated.language).toBe("ta");
    expect(migrated.masterVoiceVolume).toBe(1);
    expect(migrated.dialogueSpeed).toBe(1.25);
  });
});
