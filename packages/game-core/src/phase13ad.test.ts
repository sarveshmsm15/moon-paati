import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { CHENNAI_STATIC_COLLIDERS } from "./earthCollision";
import { REGIONAL_WORLD_CATALOG_36 } from "./phase13p";

function inspectGlb(relFromModels: string) {
  const fp = path.resolve(process.cwd(), "../../apps/web/public/models", relFromModels);
  const buf = fs.readFileSync(fp);
  expect(buf.readUInt32LE(0)).toBe(0x46546c67);
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
  const images: Array<{ bufferView?: number; uri?: string }> = gltf.images ?? [];
  const textures: Array<{ source?: number; extensions?: Record<string, unknown> }> = gltf.textures ?? [];
  for (const tex of textures) {
    if (tex.source === undefined) {
      expect(Object.keys(tex.extensions ?? {}).length).toBeGreaterThan(0);
    } else {
      expect(images[tex.source]).toBeDefined();
    }
  }
  let tris = 0;
  for (const m of gltf.meshes ?? []) {
    for (const p of m.primitives ?? []) {
      tris +=
        p.indices !== undefined
          ? (gltf.accessors[p.indices]?.count ?? 0) / 3
          : (gltf.accessors[p.attributes?.POSITION]?.count ?? 0) / 3;
    }
  }
  return Math.round(tris);
}

describe("Phase 13AD — Asset Optimization, Adyar Parking & Regional Integrity", () => {
  it("keeps optimized derivatives valid with zero dangling textures and reduced triangles", () => {
    expect(inspectGlb("optimized/in_train.glb")).toBeLessThan(80_000);
    expect(inspectGlb("optimized/in_food_cart.glb")).toBeLessThan(55_000);
    expect(inspectGlb("optimized/in_banyan_tree_lod.glb")).toBeLessThan(40_000);
    expect(inspectGlb("optimized/in_railway_station_atlas.glb")).toBeLessThan(15_000);
  });

  it("places Adyar parked red car collider cleanly inside the lane away from the right kerb", () => {
    const car = CHENNAI_STATIC_COLLIDERS.find((c) => c.id === "col_adyar_tesla");
    expect(car).toBeDefined();
    expect((car!.minX + car!.maxX) / 2).toBeCloseTo(17.35, 2);
    expect((car!.minZ + car!.maxZ) / 2).toBeCloseTo(95, 2);
    // Right bumper/wheels stay strictly inside kerb at x=19.05
    expect(car!.maxX).toBeLessThan(18.6);
  });

  it("routes regional pools to optimized derivatives for plateau, river_plains and urban_heritage", () => {
    expect(REGIONAL_WORLD_CATALOG_36.cg.vegetationFile).toBe("optimized/in_banyan_tree_lod.glb");
    expect(REGIONAL_WORLD_CATALOG_36.ka.vegetationFile).toBe("optimized/in_banyan_tree_lod.glb");
    expect(REGIONAL_WORLD_CATALOG_36.mp.vegetationFile).toBe("optimized/in_banyan_tree_lod.glb");
    expect(REGIONAL_WORLD_CATALOG_36.cg.tertiaryBuildingFile).toBe("optimized/in_railway_station_atlas.glb");
  });
});
