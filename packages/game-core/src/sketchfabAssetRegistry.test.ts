import { describe, expect, it } from "vitest";
import {
  SKETCHFAB_ASSET_REGISTRY,
  SKETCHFAB_CATEGORY_TARGETS,
} from "./sketchfabAssetRegistry";

describe("Phase 13Q-ASSET — Sketchfab Asset Registry", () => {
  it("category targets sum to exactly 300 across 15 categories", () => {
    const entries = Object.values(SKETCHFAB_CATEGORY_TARGETS);
    expect(entries).toHaveLength(15);
    expect(entries.reduce((a, b) => a + b, 0)).toBe(300);
  });

  it("registers unique asset IDs with valid /models/*.glb paths and categories", () => {
    const ids = new Set<string>();
    for (const entry of SKETCHFAB_ASSET_REGISTRY) {
      expect(ids.has(entry.assetId)).toBe(false);
      ids.add(entry.assetId);
      expect(entry.glbPath.startsWith("/models/")).toBe(true);
      expect(entry.glbPath.endsWith(".glb")).toBe(true);
      expect(entry.category in SKETCHFAB_CATEGORY_TARGETS).toBe(true);
      expect(entry.recommendedScale).toBeGreaterThan(0);
    }
    expect(SKETCHFAB_ASSET_REGISTRY.length).toBeGreaterThanOrEqual(20);
  });
});
