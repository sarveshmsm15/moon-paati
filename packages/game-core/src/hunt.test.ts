import { describe, expect, it } from "vitest";
import {
  CHALLENGE_TEMPLATES,
  HUNT_ENEMY_FAMILIES,
  HUNT_ITEMS,
  HUNT_WORLD_EVENTS,
  HUNT_ZONES,
  INITIAL_HUNT_PROGRESS,
  HUNT_STORY_CHAPTERS,
  evaluatePaatiDelivery,
  generateSecurityPuzzle,
  stepEnemyFsm,
} from "./hunt";

describe("Great Lunar Ingredient Hunt core", () => {
  it("contains all 6 story chapters, 6 enemy families, 20 challenges, and 10 events", () => {
    expect(HUNT_STORY_CHAPTERS).toHaveLength(6);
    expect(HUNT_ENEMY_FAMILIES).toHaveLength(6);
    expect(CHALLENGE_TEMPLATES).toHaveLength(20);
    expect(HUNT_WORLD_EVENTS).toHaveLength(10);
    expect(HUNT_ZONES.length).toBeGreaterThanOrEqual(6);
    expect(HUNT_ITEMS.length).toBeGreaterThanOrEqual(20);
  });

  it("strictly blocks incomplete Paati delivery and duplicate reward claims", () => {
    const ch1 = HUNT_STORY_CHAPTERS[0];
    const incomplete = evaluatePaatiDelivery(ch1, { moon_tomato: 1 }, INITIAL_HUNT_PROGRESS);
    expect(incomplete.canDeliver).toBe(false);
    expect(incomplete.missingItems.length).toBeGreaterThan(0);
    expect(incomplete.missingObjectives).toHaveLength(1);

    const readyProgress = {
      ...INITIAL_HUNT_PROGRESS,
      completedObjectives: { obj_ch1_crop: true },
    };
    const ready = evaluatePaatiDelivery(
      ch1,
      { moon_tomato: 2, golden_carrot: 1, star_berry: 1 },
      readyProgress
    );
    expect(ready.canDeliver).toBe(true);
    expect(ready.status).toBe("RETURN_REQUIRED");

    const doneProgress = {
      ...readyProgress,
      completedChapterIds: [ch1.id],
    };
    const dup = evaluatePaatiDelivery(
      ch1,
      { moon_tomato: 5, golden_carrot: 5, star_berry: 5 },
      doneProgress
    );
    expect(dup.canDeliver).toBe(false);
    expect(dup.alreadyCompleted).toBe(true);
    expect(dup.status).toBe("COMPLETED");
  });

  it("drives enemy FSM transitions accurately", () => {
    expect(
      stepEnemyFsm({
        current: "PATROL",
        hpPct: 0,
        distToPlayer: 2,
        detectRange: 14,
        attackRange: 3,
        isStunned: false,
        attackOnCooldown: false,
      })
    ).toBe("DEFEATED");

    expect(
      stepEnemyFsm({
        current: "CHASE",
        hpPct: 80,
        distToPlayer: 2,
        detectRange: 14,
        attackRange: 3,
        isStunned: true,
        attackOnCooldown: false,
      })
    ).toBe("STUNNED");

    expect(
      stepEnemyFsm({
        current: "CHASE",
        hpPct: 12,
        distToPlayer: 5,
        detectRange: 14,
        attackRange: 3,
        isStunned: false,
        attackOnCooldown: false,
      })
    ).toBe("RETREAT");

    expect(
      stepEnemyFsm({
        current: "CHASE",
        hpPct: 75,
        distToPlayer: 2.5,
        detectRange: 14,
        attackRange: 3,
        isStunned: false,
        attackOnCooldown: false,
      })
    ).toBe("ATTACK");

    expect(
      stepEnemyFsm({
        current: "CHASE",
        hpPct: 75,
        distToPlayer: 2.5,
        detectRange: 14,
        attackRange: 3,
        isStunned: false,
        attackOnCooldown: true,
      })
    ).toBe("DODGE");

    expect(
      stepEnemyFsm({
        current: "PATROL",
        hpPct: 100,
        distToPlayer: 10,
        detectRange: 14,
        attackRange: 3,
        isStunned: false,
        attackOnCooldown: false,
      })
    ).toBe("CHASE");
  });

  it("generates deterministic 4-digit security vault puzzles", () => {
    const p1 = generateSecurityPuzzle(42);
    const p2 = generateSecurityPuzzle(42);
    expect(p1.code).toEqual(p2.code);
    expect(p1.code).toHaveLength(4);
    expect(p1.hint).toContain("Vault Locksum");
  });
});
