import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CHENNAI_STATIC_COLLIDERS, SpatialColliderGrid } from "./earthCollision";
import {
  EARTH_CRITICAL_ROUTES,
  OPENING_SEQUENCE_STAGES,
  computeRouteLengthMeters,
  validateRouteClearance,
} from "./phase13wNavigation";
import {
  PHYSICS_PROFILES,
  resolvePhysicsTransition,
  stepVerticalPhysics,
  type VerticalPhysicsState,
} from "./phase13wPhysics";

const RUNTIME_MAP_PATH = path.resolve(
  __dirname,
  "../../../apps/web/public/assets/sketchfab/phase13w_full_1036_runtime_map.json"
);
const PROMOTED_PATH = path.resolve(
  __dirname,
  "../../../apps/web/public/assets/sketchfab/promoted_assets.json"
);
const PROMOTED_DIR = path.resolve(
  __dirname,
  "../../../apps/web/public/models/promoted"
);

describe("Phase 13W — Full 1,036 Runtime Map, Promoted GLBs, Physics & Navigation", () => {
  it("maps every single one of the 1,036 downloaded Sketchfab GLBs with zero duplicates", () => {
    const rmap = JSON.parse(fs.readFileSync(RUNTIME_MAP_PATH, "utf8"));
    expect(rmap.totalMapped).toBe(1036);
    expect(rmap.assets).toHaveLength(1036);

    const ids = new Set<string>();
    const uids = new Set<string>();
    for (const a of rmap.assets) {
      expect(ids.has(a.assetId)).toBe(false);
      expect(uids.has(a.uid)).toBe(false);
      ids.add(a.assetId);
      uids.add(a.uid);
      expect(["earth", "moon", "launch", "hq", "interiors"]).toContain(a.environment);
      expect(a.license).toBeTruthy();
      expect(a.poolId).toBeTruthy();
    }

    const optSum = Object.values(rmap.optimizationBreakdown as Record<string, number>).reduce((s, n) => s + n, 0);
    expect(optSum).toBe(1036);
    const envSum = Object.values(rmap.environmentBreakdown as Record<string, number>).reduce((s, n) => s + n, 0);
    expect(envSum).toBe(1036);
  });

  it("verifies promoted_assets.json references real GLB files on disk", () => {
    const prom = JSON.parse(fs.readFileSync(PROMOTED_PATH, "utf8"));
    expect(prom.count).toBe(96);
    expect(prom.promoted).toHaveLength(96);
    expect(prom.totalMB).toBeLessThan(45);
    for (const p of prom.promoted) {
      expect(p.glbPath.startsWith("/models/promoted/")).toBe(true);
      const localPath = path.join(PROMOTED_DIR, path.basename(p.glbPath));
      expect(fs.existsSync(localPath), `missing promoted file ${localPath}`).toBe(true);
    }
  });

  it("enforces distinct Earth (1G) vs Moon (1.62 m/s²) jump arcs and safe ground clamping", () => {
    const simMaxHeight = (env: "earth" | "moon") => {
      let st: VerticalPhysicsState = { y: 0, vy: 0, grounded: true, airTime: 0, energy: 100 };
      let maxH = 0;
      let steps = 0;
      for (let i = 0; i < 200; i++) {
        const res = stepVerticalPhysics({
          state: st,
          env,
          floorY: 0,
          dt: 0.02,
          jumpPressed: i === 0,
        });
        st = res.next;
        maxH = Math.max(maxH, st.y);
        steps++;
        expect(st.y).toBeGreaterThanOrEqual(0);
        if (i > 2 && st.grounded) break;
      }
      return { maxH, steps };
    };

    const earth = simMaxHeight("earth");
    const moon = simMaxHeight("moon");
    expect(PHYSICS_PROFILES.moon.realGravityMs2).toBe(1.62);
    expect(moon.maxH).toBeGreaterThan(earth.maxH * 1.8);
    expect(moon.steps).toBeGreaterThan(earth.steps * 2.0);
  });

  it("supports controlled anti-gravity hover, zero-G drag, and smooth physics transitions", () => {
    let st: VerticalPhysicsState = { y: 2, vy: 0, grounded: false, airTime: 0, energy: 100 };
    const up = stepVerticalPhysics({
      state: st,
      env: "moon",
      floorY: 0,
      dt: 0.05,
      thrustInput: 1,
      antiGravityActive: true,
    });
    expect(up.effectiveEnv).toBe("anti_gravity");
    expect(up.next.y).toBeGreaterThan(2);
    expect(up.next.energy).toBeLessThan(100);

    const zeroG = stepVerticalPhysics({
      state: { y: 10, vy: 4, grounded: false, airTime: 1, energy: 50 },
      env: "space_zero_g",
      floorY: -50,
      dt: 0.05,
      thrustInput: 0,
    });
    expect(zeroG.effectiveEnv).toBe("space_zero_g");
    expect(zeroG.next.vy).toBeLessThan(4); // damped cleanly

    const tr = resolvePhysicsTransition("earth", "moon", { y: 0, vy: 2, grounded: true, airTime: 0, energy: 100 });
    expect(tr.notice).toContain("Lunar");
    expect(tr.notice).toContain("1.62");
  });

  it("validates critical Earth routes stay clear of solid building colliders and preserves 18-step canon", () => {
    const grid = new SpatialColliderGrid(24);
    for (const c of CHENNAI_STATIC_COLLIDERS) grid.register(c);
    for (const route of EARTH_CRITICAL_ROUTES) {
      expect(computeRouteLengthMeters(route)).toBeGreaterThan(40);
      const clr = validateRouteClearance(route, grid);
      expect(clr.clear, `blocked waypoints in ${route.id}: ${clr.blockedWaypointIds.join(",")}`).toBe(true);
    }

    expect(OPENING_SEQUENCE_STAGES).toHaveLength(18);
    const school = OPENING_SEQUENCE_STAGES.find((s) => s.id === "school_losh");
    const home = OPENING_SEQUENCE_STAGES.find((s) => s.id === "rex_spawn");
    expect(school!.order).toBeGreaterThan(home!.order);
    expect(school!.canonCheck.toLowerCase()).toContain("city school");
  });
});
