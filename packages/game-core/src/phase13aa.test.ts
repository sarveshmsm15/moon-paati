import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { INDIA_REGIONS_36 } from "./indiaWorld";
import { REGIONAL_EXPEDITIONS_36 } from "./phase13n";
import { REGIONAL_WORLD_CATALOG_36 } from "./phase13p";
import { BIOME_SURFACE_PALETTES } from "./phase13zGraphics";

const OPT_DIR = path.resolve(__dirname, "../../../apps/web/public/models/sketchfab_opt");
const PROM_DIR = path.resolve(__dirname, "../../../apps/web/public/models/promoted");

describe("Phase 13AA — GLB Reference Integrity, 36-Region Diversity & 72-Site Accessibility", () => {
  it("verifies zero dangling glTF texture/image references across all 934 sketchfab_opt GLBs", () => {
    const files = fs.readdirSync(OPT_DIR).filter((f) => f.endsWith(".glb")).sort();
    expect(files).toHaveLength(934);
    const broken: string[] = [];
    for (const f of files) {
      const b = fs.readFileSync(path.join(OPT_DIR, f));
      expect(b.readUInt32LE(0), `bad magic in ${f}`).toBe(0x46546c67);
      const jl = b.readUInt32LE(12);
      const g = JSON.parse(b.subarray(20, 20 + jl).toString("utf8"));
      const imgs = g.images || [];
      for (const t of g.textures || []) {
        const ws = t.extensions?.EXT_texture_webp?.source;
        const src = ws !== undefined ? ws : t.source;
        if (src === undefined || !imgs[src]) {
          broken.push(f);
          break;
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it("verifies all 96 promoted GLBs exist and have valid GLB2 headers", () => {
    const files = fs.readdirSync(PROM_DIR).filter((f) => f.endsWith(".glb")).sort();
    expect(files).toHaveLength(96);
    for (const f of files) {
      const b = fs.readFileSync(path.join(PROM_DIR, f));
      expect(b.readUInt32LE(0)).toBe(0x46546c67);
      expect(b.readUInt32LE(4)).toBe(2);
    }
  });

  it("verifies all 36 Indian regions map to valid biome palettes, valid GLBs exist on disk, and all 72 resource sites remain unique and valid", () => {
    expect(INDIA_REGIONS_36).toHaveLength(36);
    const archetypes = new Set<string>();
    const modelsRoot = path.resolve(__dirname, "../../../apps/web/public/models");
    for (const reg of INDIA_REGIONS_36) {
      const cfg = REGIONAL_WORLD_CATALOG_36[reg.id];
      expect(cfg, `missing catalog for ${reg.id}`).toBeDefined();
      expect(BIOME_SURFACE_PALETTES[cfg.archetype]).toBeDefined();
      archetypes.add(cfg.archetype);
      const npcRel = cfg.npcProfile.modelPath.replace(/^\/models\//, "");
      expect(
        fs.existsSync(path.join(modelsRoot, npcRel)),
        `missing NPC GLB for region ${reg.id}: ${npcRel}`
      ).toBe(true);
      for (const f of [cfg.landmarkFile, cfg.secondaryBuildingFile, cfg.tertiaryBuildingFile, cfg.vegetationFile, cfg.accentPropFile]) {
        expect(
          fs.existsSync(path.join(modelsRoot, f)) || fs.existsSync(path.join(modelsRoot, "optimized", f)),
          `missing regional GLB for ${reg.id}: ${f}`
        ).toBe(true);
      }
    }
    expect(archetypes.size).toBeGreaterThanOrEqual(8);

    const allSites = REGIONAL_EXPEDITIONS_36.flatMap((e) => e.sites);
    expect(allSites).toHaveLength(72);
    expect(new Set(allSites.map((s) => s.id)).size).toBe(72);
    const totalQuota = allSites.reduce((s, x) => s + x.quantity, 0);
    expect(totalQuota).toBe(500);
  });
});
