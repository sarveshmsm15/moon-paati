import { describe, expect, it } from "vitest";
import {
  advanceSecretChain,
  completeVehicleMastery,
  createInitialMoonBatch50State,
  launchInterplanetaryExpedition,
  levelUpSkillTrack,
  registerUniverseExpansion,
} from "./phase14_246_250";

describe("Batch 50 (Phases 246–250): Vehicle/Skill Mastery, Secret Chains, Interplanetary & Evolving Universe", () => {
  it("completes vehicle mastery, levels up character skills, and advances secret chains", () => {
    let state = createInitialMoonBatch50State();
    state = completeVehicleMastery(state, "vm-rover");
    state = levelUpSkillTrack(state, "sk-engineering");
    state = advanceSecretChain(state, "shackleton-star-gate");

    expect(state.masteredVehicleIds).toContain("vm-rover");
    expect(state.skillLevels["sk-engineering"]).toBe(2);
    expect(state.secretChainSteps["shackleton-star-gate"]).toBe(1);
  });

  it("launches interplanetary endgame expeditions and registers evolving universe expansions", () => {
    let state = createInitialMoonBatch50State();
    state = launchInterplanetaryExpedition(state, "mars-phobos-relay");
    state = registerUniverseExpansion(state, "Mars Frontier", "Planet");

    expect(state.launchedInterplanetaryIds).toContain("mars-phobos-relay");
    expect(state.universeSectors.length).toBe(3);
  });
});
