import { describe, expect, it } from "vitest";
import {
  CITY_POWER_SUBSTATIONS,
  FLOOD_DRAINAGE_ZONES,
  ROOFTOP_VERTICAL_FARMS,
  clearStormDrain,
  computeFloodWaterLevel,
  createInitialCityInfraState,
  getDayNightPhaseSummary,
  irrigateAndHarvestFarm,
  repairSubstationOutage,
  toggleSmartHomeAppliance,
} from "./phase14_016_020";

describe("Phases 016–020 — Flood Sim, Day/Night, Power Grid, Smart Homes & Rooftop Farms", () => {
  it("Phase 016 & 017: lowers flood water level when storm drains are cleared and resolves day/night lamps", () => {
    const high = computeFloodWaterLevel(0.9, 0);
    const mitigated = computeFloodWaterLevel(0.9, 2);
    expect(mitigated).toBeLessThan(high);
    expect(FLOOD_DRAINAGE_ZONES.length).toBe(3);

    expect(getDayNightPhaseSummary(22).streetLampsOn).toBe(true);
    expect(getDayNightPhaseSummary(12).solarOutputPct).toBeGreaterThan(80);
  });

  it("Phase 018–020: repairs substations, toggles smart home appliances, and harvests rooftop farms", () => {
    const s0 = createInitialCityInfraState();
    const s1 = repairSubstationOutage(s0, CITY_POWER_SUBSTATIONS[1].id);
    expect(s1.ok).toBe(true);
    expect(s1.next.repairedSubstationIds).toContain("sub_guindy");

    const s2 = toggleSmartHomeAppliance(s1.next, "app_kitchen");
    expect(s2.activeApplianceIds).toContain("app_kitchen");

    const s3 = irrigateAndHarvestFarm(s2, ROOFTOP_VERTICAL_FARMS[0].id);
    expect(s3.ok).toBe(true);
    expect(s3.harvested).toBe(6);
    expect(s3.next.harvestedCropUnits).toBe(6);

    const d1 = clearStormDrain(s3.next, FLOOD_DRAINAGE_ZONES[0].id);
    expect(d1.ok).toBe(true);
  });
});
