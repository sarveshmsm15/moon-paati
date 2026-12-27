import { describe, expect, it } from "vitest";
import {
  ALIEN_ECOSYSTEM_20,
  CHALLENGES_40,
  GRAND_STORY_15,
  MAJOR_BOSSES_10,
  MAJOR_REGIONS_20,
  WORLD_100K_SECTORS,
  computeExplorationStats,
  getSectorAtWorldPos,
  getStreamedSectors,
  lunarCurvatureDropMeters,
  stepEcosystemFsm,
  worldToLocal,
} from "./world100k";

describe("100km x 100km Lunar Open-World core", () => {
  it("defines 100 sectors, 20 major regions, 20 ecosystem species, 10 bosses, 15 chapters, and 40 challenges", () => {
    expect(WORLD_100K_SECTORS).toHaveLength(100);
    expect(MAJOR_REGIONS_20).toHaveLength(20);
    expect(ALIEN_ECOSYSTEM_20).toHaveLength(20);
    expect(MAJOR_BOSSES_10).toHaveLength(10);
    expect(GRAND_STORY_15).toHaveLength(15);
    expect(CHALLENGES_40).toHaveLength(40);
  });

  it("streams only nearby sectors and leaves distant sectors unloaded", () => {
    const stream = getStreamedSectors(-5000, -5000, 1, 2);
    expect(stream.current.id).toBe("S44");
    expect(stream.highDetail).toHaveLength(9);
    expect(stream.midLod).toHaveLength(16);
    expect(stream.unloadedCount).toBe(75);

    const edge = getSectorAtWorldPos(49000, 49000);
    expect(edge.id).toBe("S99");
  });

  it("computes realistic lunar curvature drop and floating local origins", () => {
    expect(lunarCurvatureDropMeters(0)).toBeCloseTo(0, 5);
    const drop10km = lunarCurvatureDropMeters(10_000);
    expect(drop10km).toBeGreaterThan(28);
    expect(drop10km).toBeLessThan(30);

    const local = worldToLocal(10_000, 0, 0, 0);
    expect(local.x).toBe(10_000);
    expect(local.y).toBeCloseTo(-drop10km, 4);
  });

  it("drives hostile and docile ecosystem FSM states", () => {
    expect(stepEcosystemFsm({ hostile: false, hpPct: 100, distToPlayer: 3, detectRange: 14, attackRange: 2, isStunned: false, isNight: false })).toBe("FLEE");
    expect(stepEcosystemFsm({ hostile: false, hpPct: 100, distToPlayer: 30, detectRange: 14, attackRange: 2, isStunned: false, isNight: true })).toBe("SLEEP");
    expect(stepEcosystemFsm({ hostile: true, hpPct: 15, distToPlayer: 5, detectRange: 14, attackRange: 2, isStunned: false, isNight: false })).toBe("RETREAT");
    expect(stepEcosystemFsm({ hostile: true, hpPct: 80, distToPlayer: 1.5, detectRange: 14, attackRange: 2, isStunned: false, isNight: false })).toBe("ATTACK");
    expect(stepEcosystemFsm({ hostile: true, hpPct: 80, distToPlayer: 30, detectRange: 14, attackRange: 2, isStunned: false, isNight: true })).toBe("GUARD");
  });

  it("tracks exploration discovery percentage accurately", () => {
    const stats = computeExplorationStats(["S44", "S44", "S34", "INVALID"]);
    expect(stats.discoveredCount).toBe(2);
    expect(stats.totalSectors).toBe(100);
    expect(stats.percentage).toBe(2);
  });
});
