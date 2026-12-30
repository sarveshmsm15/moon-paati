import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { resolveEarthSurfaceMaterial } from "./phase13zGraphics";

describe("Phase 13AB — Surface-Aware Audio Material Resolver", () => {
  it("resolves accurate Chennai surface materials across rain, sidewalk, sand, asphalt, concrete, and grass", () => {
    expect(
      resolveEarthSurfaceMaterial({ x: 16, z: 100, sidewalkY: 0, rainIntensity: 0.6, isChennai: true })
    ).toBe("wet");
    expect(
      resolveEarthSurfaceMaterial({ x: 16, z: 100, sidewalkY: 0.15, rainIntensity: 0, isChennai: true })
    ).toBe("concrete");
    expect(
      resolveEarthSurfaceMaterial({ x: 225, z: -80, sidewalkY: 0, rainIntensity: 0, isChennai: true })
    ).toBe("sand");
    expect(
      resolveEarthSurfaceMaterial({ x: 16, z: 100, sidewalkY: 0, rainIntensity: 0, isChennai: true })
    ).toBe("asphalt");
    expect(
      resolveEarthSurfaceMaterial({ x: 0, z: -335, sidewalkY: 0, rainIntensity: 0, isChennai: true })
    ).toBe("asphalt");
    expect(
      resolveEarthSurfaceMaterial({ x: 22, z: -335, sidewalkY: 0, rainIntensity: 0, isChennai: true })
    ).toBe("concrete");
    expect(
      resolveEarthSurfaceMaterial({ x: 65, z: 22, sidewalkY: 0, rainIntensity: 0, isChennai: true })
    ).toBe("grass");
  });

  it("resolves accurate regional surface materials for desert, mountain, and tea-hill biomes", () => {
    expect(
      resolveEarthSurfaceMaterial({ x: 0, z: 24, sidewalkY: 0, rainIntensity: 0, archetype: "desert" })
    ).toBe("asphalt");
    expect(
      resolveEarthSurfaceMaterial({ x: 40, z: 40, sidewalkY: 0, rainIntensity: 0, archetype: "desert" })
    ).toBe("sand");
    expect(
      resolveEarthSurfaceMaterial({ x: 40, z: 40, sidewalkY: 0, rainIntensity: 0, archetype: "mountain" })
    ).toBe("rock");
    expect(
      resolveEarthSurfaceMaterial({ x: 40, z: 40, sidewalkY: 0, rainIntensity: 0, archetype: "tea_hills" })
    ).toBe("grass");
  });

  it("verifies in_railway_station.glb has zero dangling glTF texture or image references", () => {
    const fp = path.resolve(process.cwd(), "../../apps/web/public/models/in_railway_station.glb");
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
  });
});
