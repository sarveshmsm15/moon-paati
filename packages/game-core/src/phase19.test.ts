import { describe, expect, it } from "vitest";
import {
  DYNAMIC_WORLD_EVENTS_19,
  completeLivingWorldEvent,
  createInitialLivingWorldState,
  getGauthamLogisticsUpdate,
  getLoshContextualDialogue,
  getMituContextualBriefing,
  getNpcRoutineSlot,
  hashNpcId,
  isDynamicEventAvailable,
  migrateLivingWorldState,
  recordVisitedLocation,
  shouldUpdateNpcFrame,
  startLivingWorldEvent,
  stepLivingNpcAgent,
} from "./phase19";

describe("Phase 19: Living NPC AI, Story Interactions & Dynamic World Events", () => {
  it("assigns distinct time-of-day routines and avoids uniform synchronization", () => {
    const morningSchool = getNpcRoutineSlot("school", 8.2, hashNpcId("ped_school_1"));
    const middaySchool = getNpcRoutineSlot("school", 12.0, hashNpcId("ped_school_1"));
    const busPeak = getNpcRoutineSlot("bus_stop", 8.5, hashNpcId("ped_adyar_2"));
    expect(morningSchool.state).toMatch(/walking|running/);
    expect(middaySchool.state).toMatch(/sitting|talking|interacting/);
    expect(busPeak.state).toMatch(/waiting|standing|talking/);
  });

  it("handles signal waiting, player greeting, peer/obstacle avoidance, and stuck recovery", () => {
    const base = {
      id: "npc_1",
      x: 0,
      z: 0,
      yaw: 0,
      wpIndex: 1,
      dwellTimer: 0,
      stuckTimer: 0,
      state: "walking" as const,
      waypoints: [
        { x: 0, z: 0 },
        { x: 0, z: 10 },
      ],
      baseSpeed: 1.2,
      locationType: "street" as const,
      hour: 10,
      dt: 0.05,
      elapsedSec: 1,
    };

    const waiting = stepLivingNpcAgent({ ...base, stoppedForSignal: true });
    expect(waiting.state).toBe("waiting");
    expect(waiting.isMoving).toBe(false);

    const greeting = stepLivingNpcAgent({ ...base, playerPos: { x: 1.0, z: 1.0 } });
    expect(greeting.state).toBe("greeting");
    expect(greeting.isGreetingPlayer).toBe(true);

    const avoidingObstacle = stepLivingNpcAgent({
      ...base,
      obstacles: [{ minX: -0.4, maxX: 0.4, minZ: -0.2, maxZ: 0.5 }],
    });
    expect(avoidingObstacle.state).toBe("avoiding");

    const unstuck = stepLivingNpcAgent({
      ...base,
      stuckTimer: 2.5,
      obstacles: [{ minX: -2, maxX: 2, minZ: 0.55, maxZ: 2 }],
    });
    expect(unstuck.state).toBe("returning");
    expect(unstuck.wpIndex).toBe(0);
  });

  it("throttles distant NPC frame updates for performance", () => {
    expect(shouldUpdateNpcFrame(10, 1)).toBe(true);
    expect(shouldUpdateNpcFrame(70, 1)).toBe(false);
    expect(shouldUpdateNpcFrame(70, 2)).toBe(true);
    expect(shouldUpdateNpcFrame(140, 2)).toBe(false);
    expect(shouldUpdateNpcFrame(140, 4)).toBe(true);
  });

  it("generates campaign-aware story dialogues preserving canon", () => {
    const preSchoolLosh = getLoshContextualDialogue({
      loshMet: false,
      collected: 0,
      deposited: 0,
      assembledStages: 0,
      districtId: "dist_adyar_res",
      insideBuilding: null,
      hour: 9,
    });
    expect(preSchoolLosh.speaker).toBe("LOSH");
    expect(preSchoolLosh.line).toContain("City School Library");

    const mituCarried = getMituContextualBriefing({
      loshMet: true,
      collected: 120,
      deposited: 80,
      assembledStages: 1,
      districtId: "dist_wildarion_res",
      insideBuilding: null,
      hour: 14,
    });
    expect(mituCarried.speaker).toBe("Dr. Mitu");
    expect(mituCarried.line).toContain("40");

    const gautham = getGauthamLogisticsUpdate({
      loshMet: true,
      collected: 500,
      deposited: 450,
      assembledStages: 6,
      districtId: "dist_wildarion_res",
      insideBuilding: null,
      hour: 16,
    });
    expect(gautham.speaker).toBe("Gautham");
    expect(gautham.line).toContain("500");
  });

  it("manages optional dynamic world events and save migration idempotently", () => {
    let state = createInitialLivingWorldState();
    const hqEvent = DYNAMIC_WORLD_EVENTS_19.find((e) => e.id === "evt_earth_hq_telemetry")!;
    expect(isDynamicEventAvailable(hqEvent, 23, state.completedEventIds)).toBe(true);

    state = startLivingWorldEvent(state, hqEvent.id);
    expect(state.activeEventId).toBe(hqEvent.id);

    const firstComplete = completeLivingWorldEvent(state, hqEvent.id);
    expect(firstComplete.rewardCoins).toBe(hqEvent.rewardCoins);
    expect(firstComplete.next.completedEventIds).toContain(hqEvent.id);
    expect(firstComplete.next.mituTrust).toBeGreaterThan(state.mituTrust);

    const dupComplete = completeLivingWorldEvent(firstComplete.next, hqEvent.id);
    expect(dupComplete.rewardCoins).toBe(0);

    state = recordVisitedLocation(firstComplete.next, "school_library");
    const migrated = migrateLivingWorldState(JSON.parse(JSON.stringify(state)));
    expect(migrated.completedEventIds).toContain(hqEvent.id);
    expect(migrated.visitedLocations).toContain("school_library");
  });
});
