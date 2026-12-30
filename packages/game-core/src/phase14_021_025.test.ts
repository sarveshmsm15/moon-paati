import { describe, expect, it } from "vitest";
import {
  CHENNAI_STREET_FESTIVALS,
  CONSTRUCTION_SITES,
  EMERGENCY_DISPATCH_MISSIONS,
  SCHOOL_ACTIVITIES,
  UNDERGROUND_TUNNEL_PORTALS,
  advanceConstructionSite,
  attendFestivalMarket,
  completeSchoolActivity,
  createInitialCivicState,
  dispatchEmergencyUnit,
  traverseUndergroundTunnel,
} from "./phase14_021_025";

describe("Phases 021–025 — Schools, Emergency, Construction, Tunnels & Street Festivals", () => {
  it("Phase 021 & 022: completes school STEM activity and emergency dispatch", () => {
    const s0 = createInitialCivicState();
    const s1 = completeSchoolActivity(s0, SCHOOL_ACTIVITIES[0].id);
    expect(s1.ok).toBe(true);
    expect(s1.next.totalCivicXp).toBe(55);

    const s2 = dispatchEmergencyUnit(s1.next, EMERGENCY_DISPATCH_MISSIONS[0].id);
    expect(s2.ok).toBe(true);
    expect(s2.next.dispatchedEmergencyIds).toContain("emg_amb_adyar");
  });

  it("Phase 023: evolves construction site through stages 1 -> 2 -> 3 and caps at 3", () => {
    const s0 = createInitialCivicState();
    const c1 = advanceConstructionSite(s0, CONSTRUCTION_SITES[0].id);
    expect(c1.ok).toBe(true);
    expect(c1.newStage).toBe(2);
    const c2 = advanceConstructionSite(c1.next, CONSTRUCTION_SITES[0].id);
    expect(c2.ok).toBe(true);
    expect(c2.newStage).toBe(3);
    const c3 = advanceConstructionSite(c2.next, CONSTRUCTION_SITES[0].id);
    expect(c3.ok).toBe(false);
  });

  it("Phase 024 & 025: traverses connected underground tunnel and attends street festival", () => {
    const s0 = createInitialCivicState();
    const t = traverseUndergroundTunnel(s0, UNDERGROUND_TUNNEL_PORTALS[0].id);
    expect(t.ok).toBe(true);
    expect(t.destination?.id).toBe("tun_school");

    const f = attendFestivalMarket(t.next, CHENNAI_STREET_FESTIVALS[0].id);
    expect(f.ok).toBe(true);
    expect(f.next.attendedFestivalIds).toContain("fest_pongal");
  });
});
