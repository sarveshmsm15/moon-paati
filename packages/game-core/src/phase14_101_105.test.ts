import { describe, expect, it } from "vitest";
import {
  CHARACTER_VOICE_LINES,
  NPC_VOICE_LIBRARY,
  VOICE_IDENTITY_PROFILES,
  createInitialMoonBatch21State,
  toggleVoiceMute,
  triggerVoiceCue,
} from "./phase14_101_105";

describe("Phase 14 Batch 21 (Phases 101–105): Voice Identities & NPC Voice Library", () => {
  it("defines distinct voice profiles for Rex, Dr. Mitu, Gautham, LOSH and NPC library", () => {
    expect(Object.keys(VOICE_IDENTITY_PROFILES)).toEqual(["rex", "mitu", "gautham", "losh"]);
    expect(CHARACTER_VOICE_LINES.length).toBe(8);
    expect(NPC_VOICE_LIBRARY.length).toBe(4);
  });

  it("triggers voice cues and toggles mute state", () => {
    let state = createInitialMoonBatch21State();
    const res = triggerVoiceCue(state, "v_losh_1");
    expect(res.ok).toBe(true);
    state = res.next;
    expect(state.activeSpeakerId).toBe("losh");
    expect(state.playedLineIds).toContain("v_losh_1");

    state = toggleVoiceMute(state);
    expect(state.voiceMuted).toBe(true);
  });
});
