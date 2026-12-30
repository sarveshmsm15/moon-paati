import { describe, expect, it } from "vitest";
import {
  atlasScreenToWorld,
  clampAtlasPan,
  computeHeadingDegrees,
  getCardinalDirection,
  indiaNormToScreen,
  screenToIndiaNorm,
  worldToAtlasScreen,
} from "./earthMapCoords";

describe("Earth Map Coordinate & Heading Math", () => {
  it("computes north-up heading degrees matching Moon Minimap convention", () => {
    expect(computeHeadingDegrees(Math.PI)).toBeCloseTo(0, 5);
    expect(computeHeadingDegrees(0)).toBeCloseTo(180, 5);
    expect(computeHeadingDegrees(Math.PI / 2)).toBeCloseTo(90, 5);
    expect(computeHeadingDegrees(-Math.PI / 2)).toBeCloseTo(270, 5);
  });

  it("resolves 8-way cardinal directions accurately", () => {
    expect(getCardinalDirection(0, -10)).toBe("N");
    expect(getCardinalDirection(10, -10)).toBe("NE");
    expect(getCardinalDirection(10, 0)).toBe("E");
    expect(getCardinalDirection(10, 10)).toBe("SE");
    expect(getCardinalDirection(0, 10)).toBe("S");
    expect(getCardinalDirection(-10, 10)).toBe("SW");
    expect(getCardinalDirection(-10, 0)).toBe("W");
    expect(getCardinalDirection(-10, -10)).toBe("NW");
  });

  it("round-trips local world <-> atlas screen coordinates across zoom, pan, and viewports", () => {
    const viewports = [
      { w: 390, h: 844 },
      { w: 768, h: 1024 },
      { w: 1440, h: 900 },
    ];
    for (const vp of viewports) {
      for (const zoom of [0.6, 1.0, 2.5]) {
        const pan = { x: 24, y: -110 };
        const pt = worldToAtlasScreen(-112, -54, vp.w, vp.h, pan, zoom);
        const back = atlasScreenToWorld(pt.x, pt.y, vp.w, vp.h, pan, zoom);
        expect(back.wx).toBeCloseTo(-112, 4);
        expect(back.wz).toBeCloseTo(-54, 4);
      }
    }
  });

  it("round-trips India 0..100 normalized <-> screen coordinates across zoom and pan", () => {
    const pan = { x: 46, y: 54 };
    const pt = indiaNormToScreen(39, 80, 1280, 800, pan, 1.8);
    const back = screenToIndiaNorm(pt.x, pt.y, 1280, 800, pan, 1.8);
    expect(back.x).toBeCloseTo(39, 4);
    expect(back.y).toBeCloseTo(80, 4);
  });

  it("clamps pan within world bounds", () => {
    expect(clampAtlasPan(900, -900, 460)).toEqual({ x: 460, y: -460 });
  });
});
