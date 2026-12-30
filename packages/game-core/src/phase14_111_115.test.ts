import { describe, expect, it } from "vitest";
import {
  COMBAT_VOICE_CUES,
  EMERGENCY_BROADCASTS,
  MITU_RADIO_TRANSMISSIONS,
  NPC_DAILY_SCHEDULES,
  broadcastEmergencyAlert,
  createInitialMoonBatch23State,
  getDynamicNpcLine,
  triggerCombatVoice,
  tuneMituRadio,
} from "./phase14_111_115";

describe("Phase 14 Batch 23 (Phases 111–115): Combat Voice, Mitu Radio, Emergency Net & NPC Routines", () => {
  it("defines combat cues, Mitu radio, emergency broadcasts, and NPC schedules", () => {
    expect(COMBAT_VOICE_CUES.length).toBe(3);
    expect(MITU_RADIO_TRANSMISSIONS.length).toBe(2);
    expect(EMERGENCY_BROADCASTS.length).toBe(2);
    expect(NPC_DAILY_SCHEDULES.length).toBe(3);
  });

  it("triggers combat voice, radio, emergency broadcast, and dynamic NPC lines", () => {
    let state = createInitialMoonBatch23State();
    state = triggerCombatVoice(state, "cmb_warn").next;
    state = tuneMituRadio(state, "rad_lock").next;
    state = broadcastEmergencyAlert(state, "ebn_seismic").next;

    expect(state.commsCount).toBe(3);
    expect(getDynamicNpcLine("Observatory", "Night")).toContain("Starlight clarity");
  });
});
