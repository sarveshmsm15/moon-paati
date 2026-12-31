import { describe, expect, it } from "vitest";
import {
  ALL_RESOURCE_SITES_72,
  EXTRACTION_INTERACTION_RADIUS_M,
  HQ_INTERACTION_POS,
  HQ_INTERACTION_RADIUS_M,
  HQ_REGION_ID,
  INDIA_REGIONS_36,
  INITIAL_EXPEDITION_STATE,
  REGIONAL_EXPEDITIONS_36,
  SPACECRAFT_ASSEMBLY_STAGES,
  SPACECRAFT_COMPONENTS_12,
  TOTAL_REQUIRED_COMPONENTS,
  buildRegionalColliders,
  canInteractWithResourceSite,
  canInteractWithWildarionHQ,
  canRunAssemblyStage,
  collectPartialResourceBatch,
  collectResourceSite,
  completeAssemblyStage,
  depositCarriedAtHQ,
  getResourceSiteStatus,
  getSiteRemainingQuantity,
  getTotalAccountedComponents,
  migratePersistedExpedition,
  sumCounts,
  visitResourceSite,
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

  it("exposes exactly 72 unique sites with road-free and building-free regional coordinates", () => {
    expect(ALL_RESOURCE_SITES_72).toHaveLength(72);
    const ids = new Set(ALL_RESOURCE_SITES_72.map((s) => s.id));
    expect(ids.size).toBe(72);

    for (const reg of INDIA_REGIONS_36) {
      const exp = REGIONAL_EXPEDITIONS_36.find((r) => r.regionId === reg.id)!;
      expect(exp.sites).toHaveLength(2);
      if (reg.id === "tn") continue; // Chennai uses custom Anna Salai / Adyar map

      const nonDepotColliders = buildRegionalColliders(reg.id).filter(
        (c) => !c.id.includes("depot_crate_")
      );
      for (const s of exp.sites) {
        // Must sit cleanly outside NS/EW regional road corridors ([-8..8])
        expect(Math.abs(s.x), `${s.id} overlaps N-S road`).toBeGreaterThanOrEqual(14);
        expect(Math.abs(s.z), `${s.id} overlaps E-W road`).toBeGreaterThanOrEqual(14);

        // Must never overlap any non-depot building/landmark collider
        for (const col of nonDepotColliders) {
          const overlapsX = s.x + 4.75 > col.minX && s.x - 4.75 < col.maxX;
          const overlapsZ = s.z + 3.75 > col.minZ && s.z - 3.75 < col.maxZ;
          expect(overlapsX && overlapsZ, `${s.id} overlaps collider ${col.id}`).toBe(false);
        }
      }
    }
  });

  it("tracks unvisited -> available -> partial -> completed states, enforces physical proximity, and safely migrates legacy/partial saves", () => {
    const site = REGIONAL_EXPEDITIONS_36[1].sites[0]; // Andhra Pradesh site a
    expect(getResourceSiteStatus(INITIAL_EXPEDITION_STATE, site.id)).toBe("unvisited");
    expect(getSiteRemainingQuantity(INITIAL_EXPEDITION_STATE, site.id)).toBe(site.quantity);

    // Out-of-region & out-of-radius proximity checks block collection
    expect(canInteractWithResourceSite(site, "tn", { x: site.x, z: site.z }).ok).toBe(false);
    expect(
      canInteractWithResourceSite(site, site.regionId, {
        x: site.x + EXTRACTION_INTERACTION_RADIUS_M + 2,
        z: site.z,
      }).ok
    ).toBe(false);
    const blocked = collectResourceSite(INITIAL_EXPEDITION_STATE, site.id, {
      regionId: site.regionId,
      playerPos: { x: 0, z: 0 },
    });
    expect(blocked.ok).toBe(false);
    expect(getTotalAccountedComponents(blocked.next)).toBe(0);

    // Visit site -> transitions to available
    let st = visitResourceSite(INITIAL_EXPEDITION_STATE, site.id);
    expect(getResourceSiteStatus(st, site.id)).toBe("available");

    // Partial extraction inside interaction radius
    const firstBatch = Math.max(1, Math.floor(site.quantity / 2));
    const p1 = collectPartialResourceBatch(st, site.id, firstBatch, {
      regionId: site.regionId,
      playerPos: { x: site.x + 1, z: site.z - 1 },
    });
    expect(p1.ok).toBe(true);
    expect(p1.collectedNow).toBe(firstBatch);
    expect(p1.completedSite).toBe(site.quantity === firstBatch);
    st = p1.next;

    if (site.quantity > firstBatch) {
      expect(getResourceSiteStatus(st, site.id)).toBe("partial");
      expect(getSiteRemainingQuantity(st, site.id)).toBe(site.quantity - firstBatch);
    }

    // Complete remaining quantity without double-counting already collected partial batch
    const fin = collectResourceSite(st, site.id, {
      regionId: site.regionId,
      playerPos: { x: site.x, z: site.z },
    });
    expect(fin.ok).toBe(true);
    expect(fin.awarded?.quantity).toBe(site.quantity - firstBatch);
    st = fin.next;
    expect(getResourceSiteStatus(st, site.id)).toBe("completed");
    expect(getSiteRemainingQuantity(st, site.id)).toBe(0);
    expect(sumCounts(st.carried)).toBe(site.quantity);

    // HQ handover & assembly enforce Wildarion HQ proximity in TN at Z=-320
    expect(canInteractWithWildarionHQ("ap", HQ_INTERACTION_POS).ok).toBe(false);
    expect(canInteractWithWildarionHQ(HQ_REGION_ID, { x: 0, z: 0 }).ok).toBe(false);
    expect(
      depositCarriedAtHQ(st, { regionId: HQ_REGION_ID, playerPos: { x: 0, z: 0 } }).depositedCount
    ).toBe(0);
    const depOk = depositCarriedAtHQ(st, {
      regionId: HQ_REGION_ID,
      playerPos: HQ_INTERACTION_POS,
      radiusM: HQ_INTERACTION_RADIUS_M,
    });
    expect(depOk.depositedCount).toBe(site.quantity);
    st = depOk.next;

    // Reload migration preserves partial/completed/deposited state & clamps invalid fields
    const dirty = {
      ...st,
      visitedSiteIds: [site.id, "nonexistent_site"],
      siteCollectedCounts: { [site.id]: 9999, nonexistent_site: 50 },
      completedAssemblyStages: [0, 99],
      spacecraftCompleted: true, // fake flag without 7 stages must be cleared safely
    };
    const cleaned = migratePersistedExpedition(dirty);
    expect(cleaned.visitedSiteIds).toEqual([site.id]);
    expect(cleaned.siteCollectedCounts[site.id]).toBe(site.quantity);
    expect(cleaned.completedAssemblyStages).toEqual([]);
    expect(cleaned.spacecraftCompleted).toBe(false);
    expect(sumCounts(cleaned.deposited)).toBe(site.quantity);
  });
});
