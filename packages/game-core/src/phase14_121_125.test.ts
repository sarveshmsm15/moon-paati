import { describe, expect, it } from "vitest";
import {
  ALIEN_AUDIO_PATTERNS,
  CENTRAL_DIALOGUE_DB,
  MISSION_ASSISTANT_TIPS,
  VEHICLE_VOICE_ALERTS,
  createInitialMoonBatch25State,
  queryOptionalAiNpc,
  resolveDialoguePlayback,
} from "./phase14_121_125";

describe("Phase 14 Batch 25 (Phases 121–125): Alien Audio, Vehicle Voice, AI NPC, Assistant & Dialogue DB", () => {
  it("defines alien audio, vehicle alerts, assistant tips, and central dialogue database", () => {
    expect(ALIEN_AUDIO_PATTERNS.length).toBe(3);
    expect(VEHICLE_VOICE_ALERTS.length).toBe(3);
    expect(MISSION_ASSISTANT_TIPS.length).toBe(2);
    expect(CENTRAL_DIALOGUE_DB.length).toBe(3);
  });

  it("queries optional canon-safe AI NPC and resolves dialogue database playback", () => {
    let state = createInitialMoonBatch25State();
    state = queryOptionalAiNpc(state, "equipment");
    expect(state.aiNpcReply).toContain("Gold-Foil Shielding");

    const res = resolveDialoguePlayback(state, "db_ebn");
    expect(res.ok).toBe(true);
    expect(res.record?.priority).toBe("Critical");
    expect(res.next.dbPlaybackCount).toBe(1);
  });
});
