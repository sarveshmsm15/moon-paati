import { describe, expect, it } from "vitest";
import {
  INITIAL_EXPEDITION_STATE,
  REGIONAL_EXPEDITIONS_36,
  SPACECRAFT_ASSEMBLY_STAGES,
  TOTAL_REQUIRED_COMPONENTS,
  collectResourceSite,
  completeAssemblyStage,
  depositCarriedAtHQ,
} from "./phase13n";
import {
  assertExpeditionInvariant,
  canStartLaunch,
  getCampaignStageStatus,
  getLoshRelationshipStage,
} from "./phase13xStory";

describe("Phase 13X — Story Gates, LOSH Arc, 500 Invariant & Launch Readiness", () => {
  it("locks LOSH strictly to City School and progresses relationship gradually", () => {
    expect(getLoshRelationshipStage(100, false)).toBe("unmet");
    expect(getLoshRelationshipStage(15, true)).toBe("first_meeting");
    expect(getLoshRelationshipStage(30, true)).toBe("classmate");
    expect(getLoshRelationshipStage(50, true)).toBe("trusted_friend");
    expect(getLoshRelationshipStage(75, true)).toBe("close_companion");
    expect(getLoshRelationshipStage(95, true)).toBe("soulmate_arc");
  });

  it("enforces full progression gate: City School → 500 Parts → HQ Handover → 7-Stage Assembly → Launch", () => {
    let state = INITIAL_EXPEDITION_STATE;

    // 1. Before meeting LOSH
    expect(getCampaignStageStatus(state, false, false).stage).toBe("city_school_losh");
    expect(canStartLaunch(state).ok).toBe(false);

    // 2. After meeting LOSH, before collecting all 500
    expect(getCampaignStageStatus(state, true, false).stage).toBe("expedition_500");
    const first = REGIONAL_EXPEDITIONS_36[0].sites[0];
    state = collectResourceSite(state, first.id).next;
    expect(assertExpeditionInvariant(state).valid).toBe(true);
    expect(canStartLaunch(state).ok).toBe(false);

    // 3. Collect all 72 sites -> exact 500 carried (still blocks launch until HQ handover!)
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const site of exp.sites) {
        if (state.collectedSiteIds.includes(site.id)) continue;
        state = collectResourceSite(state, site.id).next;
      }
    }
    const invCarried = assertExpeditionInvariant(state);
    expect(invCarried.valid).toBe(true);
    expect(invCarried.collected).toBe(TOTAL_REQUIRED_COMPONENTS);
    expect(invCarried.carried).toBe(500);
    expect(getCampaignStageStatus(state, true, true).stage).toBe("hq_handover");
    expect(canStartLaunch(state).ok).toBe(false);

    // 4. Hand over to Dr. Mitu -> still blocks launch until all 7 assembly stages finish!
    state = depositCarriedAtHQ(state).next;
    const invDep = assertExpeditionInvariant(state);
    expect(invDep.valid).toBe(true);
    expect(invDep.deposited).toBe(500);
    expect(invDep.carried).toBe(0);
    expect(getCampaignStageStatus(state, true, true).stage).toBe("spacecraft_assembly");
    expect(canStartLaunch(state).ok).toBe(false);

    // 5. Complete stages 1..6 -> still blocked!
    for (let i = 0; i < 6; i++) {
      state = completeAssemblyStage(state, SPACECRAFT_ASSEMBLY_STAGES[i].stage).next;
      expect(assertExpeditionInvariant(state).valid).toBe(true);
      expect(canStartLaunch(state).ok).toBe(false);
    }

    // 6. Complete Stage 7 -> exact 500 consumed & launch cleared!
    state = completeAssemblyStage(state, 7).next;
    const invDone = assertExpeditionInvariant(state);
    expect(invDone.valid).toBe(true);
    expect(invDone.consumed).toBe(500);
    expect(invDone.deposited).toBe(0);
    expect(canStartLaunch(state).ok).toBe(true);
    expect(getCampaignStageStatus(state, true, true).stage).toBe("launch_ready");
  });

  it("rejects negative quantities, overflow, and duplicate site IDs", () => {
    expect(
      assertExpeditionInvariant({
        ...INITIAL_EXPEDITION_STATE,
        carried: { alloy_plates: -5 },
      }).valid
    ).toBe(false);
    expect(
      assertExpeditionInvariant({
        ...INITIAL_EXPEDITION_STATE,
        collectedSiteIds: ["s1", "s1"],
      }).valid
    ).toBe(false);
    expect(
      assertExpeditionInvariant({
        ...INITIAL_EXPEDITION_STATE,
        deposited: { alloy_plates: 501 },
      }).valid
    ).toBe(false);
  });
});
