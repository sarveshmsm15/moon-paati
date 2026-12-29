import { describe, expect, it } from "vitest";
import {
  INDIA_BORDER_PROVENANCE,
  INDIA_NE10M_BORDER_PATHS,
  INDIA_NE10M_CENTROIDS,
  INDIA_REGIONS_36,
  INDIA_STATE_BORDER_PATHS,
  MALL_FLOOR_HEIGHT,
  MALL_FURNITURE_PROPS,
  MALL_NPCS,
  SCHOOL_FURNITURE_PROPS,
  SCHOOL_LOSH_MEETING_POS,
  SCHOOL_NPCS,
  SCHOOL_UPPER_FLOOR_Y,
  buildInteriorPropColliders,
  createNpcRuntime,
  filterNpcsByDensity,
  stepInteriorNpc,
} from "./index";

describe("Phase 13D — Natural Earth India Boundaries", () => {
  it("preserves all 36 INDIA_REGIONS_36 IDs with non-empty SVG paths and centroids", () => {
    expect(INDIA_BORDER_PROVENANCE.regionCount).toBe(36);
    expect(INDIA_BORDER_PROVENANCE.license).toContain("CC0");
    for (const reg of INDIA_REGIONS_36) {
      const d = INDIA_NE10M_BORDER_PATHS[reg.id];
      expect(d, `missing Natural Earth path for ${reg.id}`).toBeDefined();
      expect(d.startsWith("M")).toBe(true);
      expect(d.includes("Z")).toBe(true);
      expect(INDIA_STATE_BORDER_PATHS[reg.id]).toBe(d);

      const c = INDIA_NE10M_CENTROIDS[reg.id];
      expect(c, `missing centroid for ${reg.id}`).toBeDefined();
      expect(c[0]).toBeGreaterThanOrEqual(0);
      expect(c[0]).toBeLessThanOrEqual(100);
      expect(c[1]).toBeGreaterThanOrEqual(0);
      expect(c[1]).toBeLessThanOrEqual(100);
    }
  });
});

describe("Phase 13D — City School & T. Nagar Mall Living NPCs", () => {
  it("keeps every City School NPC clear of LOSH's first-meeting library spot", () => {
    const [lx, , lz] = SCHOOL_LOSH_MEETING_POS;
    for (const npc of SCHOOL_NPCS) {
      expect(npc.floor === 0 || npc.floor === 1).toBe(true);
      expect(npc.waypoints.length).toBeGreaterThanOrEqual(1);
      if (npc.floor === 0) {
        for (const wp of npc.waypoints) {
          const dist = Math.hypot(wp.x - lx, wp.z - lz);
          expect(dist, `${npc.id} waypoint too close to LOSH`).toBeGreaterThanOrEqual(2.5);
        }
      }
    }
  });

  it("populates all 3 floors of T. Nagar Mall and respects density pooling tiers", () => {
    const floors = new Set(MALL_NPCS.map((n) => n.floor));
    expect(floors.has(0)).toBe(true);
    expect(floors.has(1)).toBe(true);
    expect(floors.has(2)).toBe(true);

    const low = filterNpcsByDensity(MALL_NPCS, "low");
    const med = filterNpcsByDensity(MALL_NPCS, "medium");
    const high = filterNpcsByDensity(MALL_NPCS, "high");
    expect(low.length).toBeGreaterThan(0);
    expect(med.length).toBeGreaterThan(low.length);
    expect(high.length).toBe(MALL_NPCS.length);
  });

  it("advances walking NPCs along waypoints and preserves floor height", () => {
    const walker = SCHOOL_NPCS.find((n) => n.waypoints.length > 1 && n.speed > 0)!;
    const rt = createNpcRuntime(walker, SCHOOL_UPPER_FLOOR_Y);
    const startX = rt.x;
    const startZ = rt.z;
    for (let i = 0; i < 20; i++) {
      stepInteriorNpc(walker, rt, 0.05, SCHOOL_UPPER_FLOOR_Y);
    }
    expect(Math.hypot(rt.x - startX, rt.z - startZ)).toBeGreaterThan(0.5);
    expect(rt.y).toBe(walker.floor * SCHOOL_UPPER_FLOOR_Y);

    const mallWalker = MALL_NPCS.find((n) => n.floor === 2 && n.waypoints.length > 1)!;
    const mrt = createNpcRuntime(mallWalker, MALL_FLOOR_HEIGHT);
    stepInteriorNpc(mallWalker, mrt, 0.05, MALL_FLOOR_HEIGHT);
    expect(mrt.y).toBe(2 * MALL_FLOOR_HEIGHT);
  });
});

describe("Phase 13D — Interior Furniture & Colliders", () => {
  it("defines valid props and builds AABB colliders for solid furniture", () => {
    expect(SCHOOL_FURNITURE_PROPS.length).toBeGreaterThan(10);
    expect(MALL_FURNITURE_PROPS.length).toBeGreaterThan(10);

    const schoolCols = buildInteriorPropColliders(SCHOOL_FURNITURE_PROPS, "sch_int");
    const mallCols = buildInteriorPropColliders(MALL_FURNITURE_PROPS, "ml_int");
    expect(schoolCols.length).toBeGreaterThan(0);
    expect(mallCols.length).toBeGreaterThan(0);
    for (const c of [...schoolCols, ...mallCols]) {
      expect(c.maxX).toBeGreaterThan(c.minX);
      expect(c.maxZ).toBeGreaterThan(c.minZ);
      expect(c.height).toBeGreaterThan(0);
    }
  });
});
