import { describe, expect, it } from "vitest";
import {
  constructHabitatModule,
  createInitialMoonBatch33State,
  equipStorageSlot,
  equipSuitMod,
  maintainHabitatModule,
  manufactureGear,
  runOxygenDistribution,
  setSuitTrimHex,
} from "./phase14_161_165";

describe("Batch 33 (Phases 161–165): Equipment, Suit Mods, Storage, Habitats & O2 Production", () => {
  it("manufactures equipment, stores it, and equips suit modifications", () => {
    let state = createInitialMoonBatch33State();
    state = manufactureGear(state, "seismic-scanner");
    expect(state.researchedComponents).toBe(4);
    expect(state.manufacturedIds).toContain("seismic-scanner");
    expect(state.storedItemIds).toContain("seismic-scanner");

    state = equipStorageSlot(state, "Tool", "seismic-scanner");
    expect(state.equippedSlots.Tool).toBe("seismic-scanner");

    state = equipSuitMod(state, "thruster-jets");
    state = setSuitTrimHex(state, "#38BDF8");
    expect(state.equippedSuitModId).toBe("thruster-jets");
    expect(state.suitTrimHex).toBe("#38BDF8");
  });

  it("constructs and maintains lunar habitats and distributes oxygen", () => {
    let state = createInitialMoonBatch33State();
    state = constructHabitatModule(state, "med-bay-pod");
    expect(state.constructedHabitatIds).toContain("med-bay-pod");

    state = maintainHabitatModule(state, "hydro-dome");
    expect(state.habitatIntegrity["hydro-dome"]).toBe(100);

    state = runOxygenDistribution(state, "electrolysis-stack-a");
    expect(state.oxygenReserve).toBe(82);
  });
});
