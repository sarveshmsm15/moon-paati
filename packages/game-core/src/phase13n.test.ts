import { describe, expect, it } from "vitest";
import {
  INDIA_REGIONS_36,
  INITIAL_EXPEDITION_STATE,
  REGIONAL_EXPEDITIONS_36,
  SPACECRAFT_ASSEMBLY_STAGES,
  SPACECRAFT_COMPONENTS_12,
  TOTAL_REQUIRED_COMPONENTS,
  canRunAssemblyStage,
  collectResourceSite,
  completeAssemblyStage,
  depositCarriedAtHQ,
  getTotalAccountedComponents,
  migratePersistedExpedition,
  sumCounts,
} from "./index";

describe("Phase 13N — 500-Component Manifest & 36-Region Invariants", () => {
  it("sums all 12 component categories, all 36 region quotas, and all 7 assembly stages to EXACTLY 500", () => {
    expect(SPACECRAFT_COMPONENTS_12.length).toBe(12);
    const catSum = SPACECRAFT_COMPONENTS_12.reduce((s, c) => s + c.requiredQty, 0);
    expect(catSum).toBe(500);
    expect(catSum).toBe(TOTAL_REQUIRED_COMPONENTS);

    expect(REGIONAL_EXPEDITIONS_36.length).toBe(36);
    const regionIds = new Set(REGIONAL_EXPEDITIONS_36.map((r) => r.regionId));
    for (const r of INDIA_REGIONS_36) {
      expect(regionIds.has(r.id), `missing expedition for ${r.id}`).toBe(true);
    }

    const totalQuota = REGIONAL_EXPEDITIONS_36.reduce((s, r) => s + r.totalQuota, 0);
    expect(totalQuota).toBe(500);

    for (const exp of REGIONAL_EXPEDITIONS_36) {
      expect(exp.totalQuota).toBeGreaterThan(0);
      expect(exp.sites.length).toBeGreaterThanOrEqual(2);
    }

    // Verify per-category regional site sum matches manifest exactly
    const siteCatTotals: Record<string, number> = {};
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const s of exp.sites) {
        siteCatTotals[s.componentId] = (siteCatTotals[s.componentId] ?? 0) + s.quantity;
      }
    }
    for (const cat of SPACECRAFT_COMPONENTS_12) {
      expect(siteCatTotals[cat.id], `mismatch for ${cat.id}`).toBe(cat.requiredQty);
    }

    // Verify 7 assembly stages consume EXACTLY 500 units
    let stageTotal = 0;
    for (const st of SPACECRAFT_ASSEMBLY_STAGES) {
      for (const v of Object.values(st.requirements)) {
        stageTotal += v ?? 0;
      }
    }
    expect(stageTotal).toBe(500);
  });

  it("executes full 72-site collection -> Dr. Mitu HQ handover -> 7-stage assembly while preserving accounting invariant", () => {
    let st = { ...INITIAL_EXPEDITION_STATE };

    // Stage 1 blocked before handover
    expect(canRunAssemblyStage(st, 1).ok).toBe(false);

    // Collect every site across all 36 regions
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const site of exp.sites) {
        const res = collectResourceSite(st, site.id);
        expect(res.ok).toBe(true);
        st = res.next;

        // Duplicate pickup must fail
        const dup = collectResourceSite(st, site.id);
        expect(dup.ok).toBe(false);
      }
    }

    expect(st.completedRegionIds.length).toBe(36);
    expect(sumCounts(st.carried)).toBe(500);
    expect(getTotalAccountedComponents(st)).toBe(500);

    // Hand over to Dr. Mitu at HQ
    const dep = depositCarriedAtHQ(st);
    expect(dep.depositedCount).toBe(500);
    st = dep.next;
    expect(sumCounts(st.carried)).toBe(0);
    expect(sumCounts(st.deposited)).toBe(500);

    // Double deposit returns 0
    expect(depositCarriedAtHQ(st).depositedCount).toBe(0);

    // Out-of-order stage 2 blocked before stage 1
    expect(canRunAssemblyStage(st, 2).ok).toBe(false);

    // Complete all 7 stages in order
    for (let s = 1; s <= 7; s++) {
      const asm = completeAssemblyStage(st, s);
      expect(asm.ok, `stage ${s} failed: ${asm.error}`).toBe(true);
      st = asm.next;
      expect(getTotalAccountedComponents(st)).toBe(500);
    }

    expect(st.spacecraftCompleted).toBe(true);
    expect(sumCounts(st.deposited)).toBe(0);
    expect(sumCounts(st.consumed)).toBe(500);

    // Safe migration round-trip preserves exact state
    const migrated = migratePersistedExpedition(JSON.parse(JSON.stringify(st)));
    expect(migrated.spacecraftCompleted).toBe(true);
    expect(getTotalAccountedComponents(migrated)).toBe(500);
  });
});
