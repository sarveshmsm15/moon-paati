import { describe, expect, it } from "vitest";
import {
  FAULT_SCENARIOS_15,
  INITIAL_WILDARION_CAREER,
  LAUNCH_STAGES_20,
  QUALIFICATION_CHALLENGES_24,
  WILDARION_NPCS,
  canAuthorizeLaunch,
  getAstronautRank,
} from "./wildarion";

describe("WILDARION SPACES Earth-to-Moon Campaign", () => {
  it("contains 24 core qualification challenges, 15 faults, 7 NPCs, and 20 launch stages", () => {
    expect(QUALIFICATION_CHALLENGES_24).toHaveLength(24);
    expect(FAULT_SCENARIOS_15).toHaveLength(15);
    expect(WILDARION_NPCS).toHaveLength(7);
    expect(LAUNCH_STAGES_20).toHaveLength(20);
  });

  it("blocks launch while critical faults remain unresolved or minimum training is incomplete", () => {
    const initial = canAuthorizeLaunch(INITIAL_WILDARION_CAREER);
    expect(initial.ready).toBe(false);
    expect(initial.blockingFaults.length).toBeGreaterThanOrEqual(2);

    const ready = canAuthorizeLaunch({
      ...INITIAL_WILDARION_CAREER,
      activeFaultIds: [],
      passedChallengeIds: ["wc_01", "wc_02", "wc_03", "wc_04"],
    });
    expect(ready.ready).toBe(true);
    expect(ready.blockingFaults).toHaveLength(0);
  });

  it("promotes astronaut career rank based on training and moon arrival", () => {
    expect(getAstronautRank(0, false).title).toBe("Candidate");
    expect(getAstronautRank(6, false).title).toBe("Junior Astronaut");
    expect(getAstronautRank(12, false).title).toBe("Qualified Astronaut");
    expect(getAstronautRank(24, false).title).toBe("Lunar Mission Crew");
    expect(getAstronautRank(24, true).title).toBe("Lunar Explorer");
  });
});
