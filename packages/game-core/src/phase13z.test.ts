import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  BIOME_SURFACE_PALETTES,
  GRAPHICS_QUALITY_PROFILES,
  LIGHTING_PRESETS,
  VFX_TIMING_PRESETS,
  clampFiniteUniform,
  mulberry32,
  resolveEarthLightingPreset,
  sunAnglesToDirection,
} from "./phase13zGraphics";
import type { RegionalTerrainArchetype } from "./phase13o";

const ALL_ARCHETYPES: RegionalTerrainArchetype[] = [
  "coastal",
  "backwater",
  "island",
  "desert",
  "mountain",
  "high_altitude",
  "tea_hills",
  "plateau",
  "river_plains",
  "urban_heritage",
];

describe("Phase 13Z — Advanced Three.js Graphics, Shaders, Lighting & VFX Core", () => {
  it("defines balanced mobile vs desktop quality profiles and all 10 lighting presets", () => {
    expect(GRAPHICS_QUALITY_PROFILES.mobile.grassInstanceCount).toBeLessThan(
      GRAPHICS_QUALITY_PROFILES.desktop.grassInstanceCount
    );
    expect(GRAPHICS_QUALITY_PROFILES.mobile.dustParticleCount).toBeLessThan(
      GRAPHICS_QUALITY_PROFILES.desktop.dustParticleCount
    );
    expect(GRAPHICS_QUALITY_PROFILES.mobile.maxDpr).toBeLessThanOrEqual(
      GRAPHICS_QUALITY_PROFILES.desktop.maxDpr
    );

    expect(Object.keys(LIGHTING_PRESETS)).toHaveLength(10);
    expect(resolveEarthLightingPreset(7.5).id).toBe("earth_morning");
    expect(resolveEarthLightingPreset(13.0).id).toBe("earth_noon");
    expect(resolveEarthLightingPreset(18.0).id).toBe("earth_sunset");
    expect(resolveEarthLightingPreset(23.0).id).toBe("earth_night");

    for (const preset of Object.values(LIGHTING_PRESETS)) {
      const dir = sunAnglesToDirection(preset.sunElevationDeg, preset.sunAzimuthDeg);
      const len = Math.hypot(dir[0], dir[1], dir[2]);
      expect(len).toBeCloseTo(1, 3);
      expect(preset.fogFar).toBeGreaterThan(preset.fogNear);
    }
  });

  it("covers all 10 Indian terrain archetypes with valid biome palettes and 5-beat VFX timings", () => {
    for (const arch of ALL_ARCHETYPES) {
      const pal = BIOME_SURFACE_PALETTES[arch];
      expect(pal, `missing palette for ${arch}`).toBeDefined();
      expect(pal.primaryColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(pal.grassTipColor).toMatch(/^#[0-9a-f]{6}$/i);
      expect(pal.roughnessMax).toBeGreaterThan(pal.roughnessMin);
    }

    for (const timing of Object.values(VFX_TIMING_PRESETS)) {
      const sum =
        timing.anticipation + timing.telegraph + timing.impact + timing.sustain + timing.aftermath;
      expect(sum).toBeCloseTo(timing.total, 2);
    }
  });

  it("guarantees deterministic PRNG, finite uniform clamping, and NaN-safe GLSL guards", () => {
    const r1 = mulberry32(42);
    const r2 = mulberry32(42);
    expect(r1()).toBe(r2());
    expect(r1()).toBe(r2());
    expect(clampFiniteUniform(Number.NaN, 0, 1, 0.5)).toBe(0.5);
    expect(clampFiniteUniform(5, 0, 1, 0.5)).toBe(1);

    const shaderSrc = fs.readFileSync(
      path.resolve(__dirname, "../../../apps/web/src/components/graphics/phase13zShaders.ts"),
      "utf8"
    );
    // Every pow( call in GLSL must guard base with max(0.0001, ...)
    const powCalls = shaderSrc.match(/pow\([^)]*\)/g) || [];
    expect(powCalls.length).toBeGreaterThanOrEqual(8);
    for (const call of powCalls) {
      expect(call, `unsafe pow call: ${call}`).toContain("max(0.0001");
    }

    const invPath = path.resolve(__dirname, "../../../scripts/phase13z_skills_inventory.json");
    const inv = JSON.parse(fs.readFileSync(invPath, "utf8"));
    expect(inv.repositories).toHaveLength(4);
    expect(inv.installedThreeJsSkillsCount).toBe(31);
    expect(new Set(inv.installedSkills).size).toBe(inv.installedSkills.length);
  });
});
