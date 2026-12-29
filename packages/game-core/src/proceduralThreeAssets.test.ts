import { describe, expect, it } from "vitest";
import {
  PROCEDURAL_ASSET_LIBRARY,
  getProceduralAssetCountsByDomain,
  getRegionalProceduralSamples,
} from "./proceduralThreeAssets";

describe("Phase 13R — Procedural Three.js Asset Library (1,120 Unique Defs)", () => {
  it("contains at least 1,100 unique procedural definitions with no duplicate IDs", () => {
    expect(PROCEDURAL_ASSET_LIBRARY.length).toBeGreaterThanOrEqual(1100);
    expect(PROCEDURAL_ASSET_LIBRARY.length).toBe(1120);

    const ids = new Set<string>();
    for (const def of PROCEDURAL_ASSET_LIBRARY) {
      expect(ids.has(def.id), `duplicate id ${def.id}`).toBe(false);
      ids.add(def.id);
      expect(def.dimensions[0]).toBeGreaterThan(0);
      expect(def.dimensions[1]).toBeGreaterThan(0);
      expect(def.dimensions[2]).toBeGreaterThan(0);
      expect(def.primaryColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(def.secondaryColor).toMatch(/^#[0-9a-fA-F]{6}$/);
      expect(def.archetypes.length).toBeGreaterThan(0);
    }
  });

  it("covers all 6 procedural domains and serves samples per regional archetype", () => {
    const counts = getProceduralAssetCountsByDomain();
    expect(counts.buildings_structures).toBe(220);
    expect(counts.rocks_geology).toBe(200);
    expect(counts.trees_vegetation).toBe(220);
    expect(counts.street_infrastructure).toBe(180);
    expect(counts.minerals_resources).toBe(140);
    expect(counts.space_research_equipment).toBe(160);

    const desert = getRegionalProceduralSamples("desert", 6);
    expect(desert).toHaveLength(6);
    const coastal = getRegionalProceduralSamples("coastal", 6);
    expect(coastal).toHaveLength(6);
  });
});
