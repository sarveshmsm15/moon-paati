/**
 * Durable server-side player city-activity store (Phase 13G).
 * Uses atomic write-to-temp + rename so restarts or crashes never corrupt JSON state.
 * Stores per-player orders, consumables, claimed rewards (idempotent), and bus trips.
 * Can be swapped for Prisma/Postgres in production behind the same interface.
 */

import fs from "node:fs";
import path from "node:path";

export interface StoredPlayerActivity {
  playerId: string;
  consumables: Record<string, number>;
  completedOrderIds: string[];
  claimedRewardIds: string[];
  busTripsCompleted: number;
  updatedAtIso: string;
}

interface StoreFileShape {
  version: 1;
  players: Record<string, StoredPlayerActivity>;
}

const DEFAULT_STORE_PATH = path.resolve(
  process.env.CITY_STORE_PATH || path.join(process.cwd(), ".data", "city_activities.json")
);

export class CityActivityStore {
  private filePath: string;
  private data: StoreFileShape;

  constructor(filePath = DEFAULT_STORE_PATH) {
    this.filePath = filePath;
    this.data = this.load();
  }

  private load(): StoreFileShape {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = JSON.parse(fs.readFileSync(this.filePath, "utf8")) as Partial<StoreFileShape>;
        if (raw && raw.version === 1 && raw.players && typeof raw.players === "object") {
          return { version: 1, players: raw.players };
        }
      }
    } catch {
      // Corrupt or unreadable file falls back cleanly to empty store
    }
    return { version: 1, players: {} };
  }

  private flush(): void {
    const dir = path.dirname(this.filePath);
    fs.mkdirSync(dir, { recursive: true });
    const tmp = `${this.filePath}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(this.data, null, 2), "utf8");
    fs.renameSync(tmp, this.filePath);
  }

  public getPlayer(playerId: string): StoredPlayerActivity {
    const existing = this.data.players[playerId];
    if (existing) {
      return {
        ...existing,
        consumables: { ...existing.consumables },
        completedOrderIds: [...existing.completedOrderIds],
        claimedRewardIds: [...existing.claimedRewardIds],
      };
    }
    return {
      playerId,
      consumables: {},
      completedOrderIds: [],
      claimedRewardIds: [],
      busTripsCompleted: 0,
      updatedAtIso: new Date().toISOString(),
    };
  }

  public recordCollectedOrder(playerId: string, orderId: string, itemId: string, quantity: number): boolean {
    const p = this.getPlayer(playerId);
    if (p.completedOrderIds.includes(orderId)) return false; // idempotent duplicate protection
    p.completedOrderIds.push(orderId);
    p.consumables[itemId] = (p.consumables[itemId] ?? 0) + Math.max(1, Math.floor(quantity));
    p.updatedAtIso = new Date().toISOString();
    this.data.players[playerId] = p;
    this.flush();
    return true;
  }

  public recordRewardClaim(playerId: string, rewardId: string): boolean {
    const p = this.getPlayer(playerId);
    if (p.claimedRewardIds.includes(rewardId)) return false; // strictly once per player
    p.claimedRewardIds.push(rewardId);
    p.updatedAtIso = new Date().toISOString();
    this.data.players[playerId] = p;
    this.flush();
    return true;
  }

  public recordBusTrip(playerId: string): number {
    const p = this.getPlayer(playerId);
    p.busTripsCompleted += 1;
    p.updatedAtIso = new Date().toISOString();
    this.data.players[playerId] = p;
    this.flush();
    return p.busTripsCompleted;
  }
}
