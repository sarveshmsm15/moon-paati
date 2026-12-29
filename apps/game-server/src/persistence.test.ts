import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CityActivityStore } from "./persistence";

describe("Phase 13G — Durable CityActivityStore Persistence", () => {
  it("persists orders, rewards, and bus trips across server restarts with duplicate prevention", () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mp-city-store-"));
    const storeFile = path.join(tmpDir, "city_activities.json");

    try {
      const s1 = new CityActivityStore(storeFile);
      expect(s1.recordCollectedOrder("player_a", "ord_1", "it_ginger_tea", 2)).toBe(true);
      expect(s1.recordCollectedOrder("player_a", "ord_1", "it_ginger_tea", 2)).toBe(false); // duplicate blocked
      expect(s1.recordRewardClaim("player_a", "dyn_m_chai")).toBe(true);
      expect(s1.recordRewardClaim("player_a", "dyn_m_chai")).toBe(false); // duplicate blocked
      expect(s1.recordBusTrip("player_a")).toBe(1);

      // Simulate full server restart / second device reconnect reading durable disk file
      const s2 = new CityActivityStore(storeFile);
      const pA = s2.getPlayer("player_a");
      expect(pA.consumables.it_ginger_tea).toBe(2);
      expect(pA.completedOrderIds).toEqual(["ord_1"]);
      expect(pA.claimedRewardIds).toEqual(["dyn_m_chai"]);
      expect(pA.busTripsCompleted).toBe(1);

      // Different account remains isolated
      const pB = s2.getPlayer("player_b");
      expect(pB.completedOrderIds).toEqual([]);
      expect(pB.claimedRewardIds).toEqual([]);
      expect(pB.busTripsCompleted).toBe(0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
