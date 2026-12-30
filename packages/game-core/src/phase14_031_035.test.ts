import { describe, expect, it } from "vitest";
import {
  LUNAR_LAVA_TUBES,
  OXYGEN_REFILL_STATIONS,
  RADIATION_ZONES,
  computeLunarMomentumVector,
  createInitialMoonBatch7State,
  equipRadiationShielding,
  refillOxygenTank,
  stepOxygenAndRadiation,
  surveyLavaTube,
} from "./phase14_031_035";

describe("Phases 031–035 — Lava Tubes, Dust Storms, Low-G Momentum, O2 & Radiation", () => {
  it("surveys lava tubes and preserves low-G momentum", () => {
    const s0 = createInitialMoonBatch7State();
    const t = surveyLavaTube(s0, LUNAR_LAVA_TUBES[0].id);
    expect(t.ok).toBe(true);
    expect(t.next.surveyedTubeIds).toContain("tube_marius");

    const mom = computeLunarMomentumVector(5, 0, 0, 0, 0.1);
    expect(mom.vx).toBeGreaterThan(4);
    expect(mom.vx).toBeLessThan(5);
  });

  it("drains O2 outside stations, refills near O2 stations, and mitigates radiation with shielding", () => {
    let s = createInitialMoonBatch7State();
    s = { ...s, dustStorm: "dust_squall" };
    s = stepOxygenAndRadiation(s, 300, 300, 1.0);
    expect(s.oxygenPct).toBeLessThan(100);

    const refilled = refillOxygenTank(s);
    expect(refilled.oxygenPct).toBe(100);

    const radPos = RADIATION_ZONES[0].pos;
    const exposed = stepOxygenAndRadiation(refilled, radPos[0], radPos[2], 1.0);
    expect(exposed.radExposure).toBeGreaterThan(0);

    const shielded = equipRadiationShielding(exposed);
    expect(shielded.shieldUpgraded).toBe(true);
    expect(shielded.radExposure).toBe(0);
    expect(OXYGEN_REFILL_STATIONS.length).toBe(3);
  });
});
