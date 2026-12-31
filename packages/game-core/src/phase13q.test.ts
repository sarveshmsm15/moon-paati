import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import {
  INITIAL_EXPEDITION_STATE,
  REGIONAL_EXPEDITIONS_36,
  TOTAL_REQUIRED_COMPONENTS,
  getTotalAccountedComponents,
  migratePersistedExpedition,
} from "./phase13n";
import {
  EXTRACTION_METHODS_12,
  REGIONAL_FACILITIES_36,
  REGIONAL_WILDLIFE_BY_ARCHETYPE,
  RESOURCE_SITE_EXTRACTION_MAP,
  buildRegionalColliders,
  completePartialResourceExtraction,
  completeResourceExtraction,
  getFieldOfficerDialogue,
  getSiteExtractionSpec,
} from "./phase13q";

describe("Phase 13Q — Interactive Resource Extraction, Facilities, Officers & Colliders", () => {
  it("registers all 12 extraction methods and maps all 72 resource sites cleanly", () => {
    expect(Object.keys(EXTRACTION_METHODS_12)).toHaveLength(12);
    expect(Object.keys(RESOURCE_SITE_EXTRACTION_MAP)).toHaveLength(72);

    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const site of exp.sites) {
        const { meta, method } = getSiteExtractionSpec(site);
        expect(meta.siteId).toBe(site.id);
        expect(meta.regionId).toBe(exp.regionId);
        expect(method.label.length).toBeGreaterThan(4);
        expect(method.instruction.length).toBeGreaterThan(10);
        expect(meta.targetFreq).toBeGreaterThanOrEqual(20);
        expect(meta.targetFreq).toBeLessThanOrEqual(80);
      }
    }
  });

  it("blocks rewards on failed extraction, blocks duplicates, and preserves exact 500-component sum", () => {
    const firstSite = REGIONAL_EXPEDITIONS_36[0].sites[0];

    // Failure awards ZERO
    const failRes = completeResourceExtraction(INITIAL_EXPEDITION_STATE, firstSite.id, false);
    expect(failRes.ok).toBe(false);
    expect(failRes.awarded).toBeUndefined();
    expect(failRes.next.collectedSiteIds).toHaveLength(0);
    expect(getTotalAccountedComponents(failRes.next)).toBe(0);

    // Success awards exact quantity
    const passRes = completeResourceExtraction(INITIAL_EXPEDITION_STATE, firstSite.id, true);
    expect(passRes.ok).toBe(true);
    expect(passRes.awarded?.quantity).toBe(firstSite.quantity);
    expect(passRes.next.collectedSiteIds).toContain(firstSite.id);

    // Duplicate blocked
    const dupRes = completeResourceExtraction(passRes.next, firstSite.id, true);
    expect(dupRes.ok).toBe(false);
    expect(getTotalAccountedComponents(dupRes.next)).toBe(firstSite.quantity);

    // Complete all 72 sites -> exact 500 and valid after reload migration
    let state = INITIAL_EXPEDITION_STATE;
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const site of exp.sites) {
        const r = completeResourceExtraction(state, site.id, true);
        expect(r.ok).toBe(true);
        state = r.next;
      }
    }
    expect(getTotalAccountedComponents(state)).toBe(TOTAL_REQUIRED_COMPONENTS);
    const reloaded = migratePersistedExpedition(JSON.parse(JSON.stringify(state)));
    expect(getTotalAccountedComponents(reloaded)).toBe(TOTAL_REQUIRED_COMPONENTS);
    expect(reloaded.collectedSiteIds).toHaveLength(72);
    expect(reloaded.completedRegionIds).toHaveLength(36);
  });

  it("defines 36 regional facilities (5 flagship detailed + 31 procedural configured)", () => {
    expect(Object.keys(REGIONAL_FACILITIES_36)).toHaveLength(36);
    const flagships = Object.values(REGIONAL_FACILITIES_36).filter((f) => f.tier === "flagship_detailed");
    const procedural = Object.values(REGIONAL_FACILITIES_36).filter((f) => f.tier === "procedural_configured");
    expect(flagships).toHaveLength(5);
    expect(procedural).toHaveLength(31);
  });

  it("updates field officer dialogue across unstarted, partial, and complete region states", () => {
    const exp = REGIONAL_EXPEDITIONS_36[0];
    const d0 = getFieldOfficerDialogue(exp.regionId, INITIAL_EXPEDITION_STATE);
    expect(d0.stage).toBe("unstarted");
    expect(d0.collectedInRegion).toBe(0);

    const s1 = completeResourceExtraction(INITIAL_EXPEDITION_STATE, exp.sites[0].id, true).next;
    const d1 = getFieldOfficerDialogue(exp.regionId, s1);
    expect(d1.stage).toBe("partial");
    expect(d1.collectedInRegion).toBe(1);

    const s2 = completeResourceExtraction(s1, exp.sites[1].id, true).next;
    const d2 = getFieldOfficerDialogue(exp.regionId, s2);
    expect(d2.stage).toBe("complete");
    expect(d2.collectedInRegion).toBe(2);
    expect(d2.guidance).toContain("Gautham");
    expect(d2.guidance).toContain("Dr. Mitu");
  });

  it("blocks rewards on failed partial extraction and matches depot colliders to region sites", () => {
    const apExp = REGIONAL_EXPEDITIONS_36.find((r) => r.regionId === "ap")!;
    const site = apExp.sites[0];
    const failPartial = completePartialResourceExtraction(
      INITIAL_EXPEDITION_STATE,
      site.id,
      2,
      false,
      { regionId: site.regionId, playerPos: { x: site.x, z: site.z } }
    );
    expect(failPartial.ok).toBe(false);
    expect(failPartial.collectedNow).toBe(0);
    expect(getTotalAccountedComponents(failPartial.next)).toBe(0);

    const okPartial = completePartialResourceExtraction(
      INITIAL_EXPEDITION_STATE,
      site.id,
      2,
      true,
      { regionId: site.regionId, playerPos: { x: site.x, z: site.z } }
    );
    expect(okPartial.ok).toBe(true);
    expect(okPartial.collectedNow).toBe(Math.min(2, site.quantity));

    // Verify depot colliders center around ap's real site offsets rather than stale (-24, 4)
    const colliders = buildRegionalColliders("ap");
    const depot0 = colliders.find((c) => c.id === "ap_depot_crate_0");
    expect(depot0).toBeDefined();
    expect(depot0!.minX).toBeLessThan(site.x);
    expect(depot0!.maxX).toBeGreaterThan(site.x - 3);
  });

  it("defines wildlife for all 10 archetypes and positive-extent colliders for all 36 regions", () => {
    expect(Object.keys(REGIONAL_WILDLIFE_BY_ARCHETYPE)).toHaveLength(10);
    for (const reg of INDIA_REGIONS_36) {
      const colliders = buildRegionalColliders(reg.id);
      expect(colliders.length).toBeGreaterThanOrEqual(7);
      for (const c of colliders) {
        expect(c.maxX).toBeGreaterThan(c.minX);
        expect(c.maxZ).toBeGreaterThan(c.minZ);
        expect(c.height).toBeGreaterThan(0);
      }
    }
  });
});
