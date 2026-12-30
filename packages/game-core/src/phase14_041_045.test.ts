import { describe, expect, it } from "vitest";
import {
  ABANDONED_SPACECRAFT,
  ALIEN_TRANSMISSIONS,
  LUNAR_COMM_TOWERS,
  LUNAR_RESEARCH_LABS,
  OBSERVATORY_TARGETS,
  alignCommTower,
  createInitialMoonBatch9State,
  mapObservatoryTarget,
  runLabExperiment,
  salvageAbandonedSpacecraft,
  triangulateAlienSignal,
} from "./phase14_041_045";

describe("Phase 14 Batch 9 (Phases 041–045): Observatory, Labs, Wrecks, Signals & Comms", () => {
  it("defines observatory targets, labs, wrecks, alien signals, and comm towers", () => {
    expect(OBSERVATORY_TARGETS.length).toBe(3);
    expect(LUNAR_RESEARCH_LABS.length).toBe(2);
    expect(ABANDONED_SPACECRAFT.length).toBe(2);
    expect(ALIEN_TRANSMISSIONS.length).toBe(3);
    expect(LUNAR_COMM_TOWERS.length).toBe(2);
  });

  it("maps targets, runs lab experiments, salvages wrecks, triangulates signals, and aligns towers", () => {
    let state = createInitialMoonBatch9State();

    const obs = mapObservatoryTarget(state, "obs_pulsar");
    expect(obs.ok).toBe(true);
    state = obs.next;
    expect(state.totalSciencePoints).toBe(140);

    const lab = runLabExperiment(state, "lab_biopond");
    expect(lab.ok).toBe(true);
    state = lab.next;
    expect(state.totalSciencePoints).toBe(290);

    const wreck = salvageAbandonedSpacecraft(state, "wreck_surveyor");
    expect(wreck.ok).toBe(true);
    state = wreck.next;
    expect(state.recoveredPartsCount).toBe(4);

    const sig = triangulateAlienSignal(state, "sig_alpha");
    expect(sig.ok).toBe(true);
    state = sig.next;
    expect(state.triangulatedSignalIds).toContain("sig_alpha");

    const t1 = alignCommTower(state, "comm_south");
    expect(t1.ok).toBe(true);
    state = t1.next;
    expect(state.emergencyTransmissionSent).toBe(false);

    const t2 = alignCommTower(state, "comm_tycho");
    expect(t2.ok).toBe(true);
    state = t2.next;
    expect(state.emergencyTransmissionSent).toBe(true);
  });
});
