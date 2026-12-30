import { describe, expect, it } from "vitest";
import {
  ALIEN_CITY_DISTRICTS,
  GRAVITY_CHAMBERS,
  LUNAR_ECOSYSTEM_ORGANISMS,
  LUNAR_EXPEDITIONS,
  POLAR_BASE_FACILITIES,
  createInitialMoonBatch10State,
  exploreAlienCityDistrict,
  launchSurvivalExpedition,
  solveGravityChamber,
  studyLunarOrganism,
  upgradePolarFacility,
} from "./phase14_046_050";

describe("Phase 14 Batch 10 (Phases 046–050): Ecosystems, Gravity Chambers, Alien City, Expeditions & Polar Base", () => {
  it("defines organisms, gravity chambers, alien city districts, expeditions, and polar facilities", () => {
    expect(LUNAR_ECOSYSTEM_ORGANISMS.length).toBe(3);
    expect(GRAVITY_CHAMBERS.length).toBe(2);
    expect(ALIEN_CITY_DISTRICTS.length).toBe(3);
    expect(LUNAR_EXPEDITIONS.length).toBe(2);
    expect(POLAR_BASE_FACILITIES.length).toBe(3);
  });

  it("supports studying organisms, solving gravity chambers, exploring alien city, launching expeditions, and upgrading facilities", () => {
    let state = createInitialMoonBatch10State();

    const org = studyLunarOrganism(state, "org_lichen");
    expect(org.ok).toBe(true);
    state = org.next;
    expect(state.bioSciencePoints).toBe(130);

    const grav = solveGravityChamber(state, "grav_zero");
    expect(grav.ok).toBe(true);
    state = grav.next;
    expect(state.solvedChamberIds).toContain("grav_zero");

    const city = exploreAlienCityDistrict(state, "city_spire");
    expect(city.ok).toBe(true);
    state = city.next;
    expect(state.exploredCityDistrictIds).toContain("city_spire");

    const exp = launchSurvivalExpedition(state, "exp_rim");
    expect(exp.ok).toBe(true);
    state = exp.next;
    expect(state.expeditionRations).toBe(3);

    const fac = upgradePolarFacility(state, "fac_biodome");
    expect(fac.ok).toBe(true);
    state = fac.next;
    expect(state.facilityLevels.fac_biodome).toBe(2);
    expect(state.expeditionRations).toBe(6);
  });
});
