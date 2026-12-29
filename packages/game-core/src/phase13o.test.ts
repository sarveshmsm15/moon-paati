import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import {
  INITIAL_EXPEDITION_STATE,
  REGIONAL_EXPEDITIONS_36,
  SPACECRAFT_ASSEMBLY_STAGES,
  SPACECRAFT_COMPONENTS_12,
  TOTAL_REQUIRED_COMPONENTS,
  collectResourceSite,
  completeAssemblyStage,
  depositCarriedAtHQ,
} from "./phase13n";
import {
  CHARACTER_CANON_13O,
  COLLECTION_METHODS_12,
  INDIA_OPTIONAL_ACTIVITIES,
  PHASE13O_STORY_CHAPTERS,
  REGIONAL_ENVIRONMENT_PROFILES_36,
  WILDARION_HQ_ROOMS,
  buildGauthamBriefing,
} from "./phase13o";

describe("Phase 13O — Character Canon, Gautham Briefing & Regional Profiles", () => {
  it("preserves permanent character canon (Dr. Mitu is Rex's sister, strictly non-romantic)", () => {
    expect(CHARACTER_CANON_13O.drMitu.relationshipToRex).toBe("sister");
    expect(CHARACTER_CANON_13O.drMitu.romanticInterest).toBe(false);
    expect(CHARACTER_CANON_13O.gautham.designation).toBe("Personal Assistant to Dr. Mitu");
    expect(CHARACTER_CANON_13O.gautham.modelPath).toBe("/models/ec2_craftsman.glb");
  });

  it("provides a 7-chapter story arc and at least 12 Wildarion HQ walkable rooms", () => {
    expect(PHASE13O_STORY_CHAPTERS).toHaveLength(7);
    expect(PHASE13O_STORY_CHAPTERS.map((c) => c.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(WILDARION_HQ_ROOMS.length).toBeGreaterThanOrEqual(12);
    expect(INDIA_OPTIONAL_ACTIVITIES.length).toBeGreaterThanOrEqual(6);
  });

  it("maps every single INDIA_REGIONS_36 ID to a distinct regional environment profile", () => {
    expect(INDIA_REGIONS_36).toHaveLength(36);
    const archetypes = new Set<string>();
    for (const reg of INDIA_REGIONS_36) {
      const profile = REGIONAL_ENVIRONMENT_PROFILES_36[reg.id];
      expect(profile, `missing env profile for ${reg.id}`).toBeDefined();
      expect(profile.regionId).toBe(reg.id);
      expect(profile.skyColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(profile.fogColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(profile.groundColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(profile.accentColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      archetypes.add(profile.archetype);
    }
    expect(archetypes.size).toBeGreaterThanOrEqual(8);
  });

  it("defines a distinct collection method for all 12 spacecraft component categories", () => {
    expect(SPACECRAFT_COMPONENTS_12).toHaveLength(12);
    for (const cat of SPACECRAFT_COMPONENTS_12) {
      const method = COLLECTION_METHODS_12[cat.id];
      expect(method, `missing collection method for ${cat.id}`).toBeTruthy();
      expect(method.length).toBeGreaterThan(10);
    }
  });

  it("updates Gautham's live briefing accurately across empty, partial, 500-collected, and completed states", () => {
    // 1. Empty state
    const empty = buildGauthamBriefing(INITIAL_EXPEDITION_STATE);
    expect(empty.remainingToCollect).toBe(TOTAL_REQUIRED_COMPONENTS);
    expect(empty.carriedCount).toBe(0);
    expect(empty.depositedCount).toBe(0);
    expect(empty.consumedCount).toBe(0);
    expect(empty.completedRegionsCount).toBe(0);
    expect(empty.nextRegionName).toBeTruthy();
    expect(empty.nextAssemblyTitle).toContain("Stage 1");

    // 2. Partial state (scan one site)
    const firstSite = REGIONAL_EXPEDITIONS_36[0].sites[0];
    const partialRes = collectResourceSite(INITIAL_EXPEDITION_STATE, firstSite.id);
    expect(partialRes.ok).toBe(true);
    const partial = buildGauthamBriefing(partialRes.next);
    expect(partial.carriedCount).toBe(firstSite.quantity);
    expect(partial.remainingToCollect).toBe(TOTAL_REQUIRED_COMPONENTS - firstSite.quantity);
    expect(partial.headline).toBe(CHARACTER_CANON_13O.gautham.lines.report);

    // 3. All 500 collected (carried, not yet deposited)
    let state = INITIAL_EXPEDITION_STATE;
    for (const exp of REGIONAL_EXPEDITIONS_36) {
      for (const site of exp.sites) {
        const res = collectResourceSite(state, site.id);
        expect(res.ok).toBe(true);
        state = res.next;
      }
    }
    const allCarried = buildGauthamBriefing(state);
    expect(allCarried.remainingToCollect).toBe(0);
    expect(allCarried.carriedCount).toBe(500);
    expect(allCarried.completedRegionsCount).toBe(36);
    expect(allCarried.headline).toContain("Hand them over to Dr. Mitu");

    // 4. All 500 deposited at HQ
    const depRes = depositCarriedAtHQ(state);
    state = depRes.next;
    const allDeposited = buildGauthamBriefing(state);
    expect(allDeposited.carriedCount).toBe(0);
    expect(allDeposited.depositedCount).toBe(500);
    expect(allDeposited.headline).toBe(CHARACTER_CANON_13O.gautham.lines.briefing);

    // 5. All 7 assembly stages completed
    for (const st of SPACECRAFT_ASSEMBLY_STAGES) {
      const aRes = completeAssemblyStage(state, st.stage);
      expect(aRes.ok).toBe(true);
      state = aRes.next;
    }
    const done = buildGauthamBriefing(state);
    expect(done.consumedCount).toBe(500);
    expect(done.depositedCount).toBe(0);
    expect(done.nextAssemblyTitle).toBeNull();
    expect(done.headline).toContain("Final spacecraft inspection approved");
  });
});
