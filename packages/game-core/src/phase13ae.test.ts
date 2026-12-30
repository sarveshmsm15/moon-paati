import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import { REGIONAL_EXPEDITIONS_36 } from "./phase13n";
import {
  REGIONAL_WORLD_CATALOG_36,
  getRegionalLandmarkProfile,
} from "./phase13p";

describe("Phase 13AE — Regional Authenticity, Landmark Differentiation & Clean Assets", () => {
  it("provides a bespoke RegionalLandmarkProfile for all 36 Indian States & UTs", () => {
    expect(INDIA_REGIONS_36.length).toBe(36);
    for (const reg of INDIA_REGIONS_36) {
      const lm = getRegionalLandmarkProfile(reg.id);
      expect(lm.regionId).toBe(reg.id);
      expect(lm.title.length).toBeGreaterThan(4);
      expect(lm.primaryHex).toMatch(/^#[0-9a-f]{6}$/i);
      expect(lm.secondaryHex).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("eliminates generic in_temple.glb overuse outside Dravidian South India", () => {
    for (const id of ["br", "wb", "jh", "mh", "mp", "tr", "kl", "rj", "la", "hp", "ar", "dl"]) {
      const cfg = REGIONAL_WORLD_CATALOG_36[id];
      expect(cfg).toBeDefined();
      expect(cfg.landmarkFile).not.toBe("in_temple.glb");
    }
    expect(getRegionalLandmarkProfile("dl").kind).toBe("india_gate");
    expect(getRegionalLandmarkProfile("br").kind).toBe("nalanda_stupa_arch");
    expect(getRegionalLandmarkProfile("wb").kind).toBe("victoria_marble_rotunda");
    expect(getRegionalLandmarkProfile("rj").kind).toBe("sandstone_fort_gate");
    expect(getRegionalLandmarkProfile("mh").kind).toBe("gateway_basalt_arch");
    expect(getRegionalLandmarkProfile("mp").kind).toBe("sanchi_torana_stupa");
    expect(getRegionalLandmarkProfile("kl").kind).toBe("coastal_pavilion");
    expect(getRegionalLandmarkProfile("ld").kind).toBe("maritime_coral_lighthouse");
  });

  it("provides clean optimized derivatives for 0672 foliage and 018 village plaster", () => {
    const repoRoot = path.resolve(__dirname, "../../..");
    const cleanTree = path.join(repoRoot, "apps/web/public/models/optimized/sf_t_trees_plants_0672_clean.glb");
    const warmHouse = path.join(repoRoot, "apps/web/public/models/optimized/sf_houses_shops_village_018_warm.glb");
    expect(fs.existsSync(cleanTree)).toBe(true);
    expect(fs.existsSync(warmHouse)).toBe(true);
    const glbModelSrc = fs.readFileSync(
      path.join(repoRoot, "apps/web/src/components/game/GlbModel.tsx"),
      "utf8"
    );
    expect(glbModelSrc).toContain("optimized/sf_t_trees_plants_0672_clean.glb");
    expect(glbModelSrc).toContain("optimized/sf_houses_shops_village_018_warm.glb");
  });

  it("preserves the 500-component spacecraft expedition invariant", () => {
    const total = REGIONAL_EXPEDITIONS_36.reduce((sum, r) => sum + r.totalQuota, 0);
    expect(total).toBe(500);
  });
});
