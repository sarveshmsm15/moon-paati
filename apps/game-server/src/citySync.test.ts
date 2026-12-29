import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { createGameServer } from "./index";
import { DEFAULT_CUSTOMIZATION } from "@moon-paati/game-core";
import type { ServerToClientMessage } from "@moon-paati/shared-types";

function waitForMessage(
  ws: WebSocket,
  predicate: (msg: ServerToClientMessage) => boolean
): Promise<ServerToClientMessage> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out waiting for WS message")), 4000);
    const handler = (raw: WebSocket.RawData) => {
      const msg = JSON.parse(raw.toString()) as ServerToClientMessage;
      if (predicate(msg)) {
        clearTimeout(timer);
        ws.off("message", handler);
        resolve(msg);
      }
    };
    ws.on("message", handler);
  });
}

describe("Phase 13F two-client authoritative city synchronization", () => {
  const PORT = 4107;
  let tmpDir: string;
  let server: ReturnType<typeof createGameServer>;

  beforeAll(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "mp-city-sync-"));
    server = createGameServer(PORT, { storePath: path.join(tmpDir, "city.json") });
  });

  afterAll(async () => {
    await server.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it("syncs initial city snapshot, enforces order/seat/reward authority, and cleans up on disconnect", async () => {
    const c1 = new WebSocket(`ws://localhost:${PORT}`);
    const c2 = new WebSocket(`ws://localhost:${PORT}`);
    await Promise.all([
      new Promise<void>((res) => c1.once("open", () => res())),
      new Promise<void>((res) => c2.once("open", () => res())),
    ]);

    try {
      const j1P = waitForMessage(c1, (m) => m.type === "room_joined");
      c1.send(JSON.stringify({ type: "create_room", playerId: "p1", displayName: "Rex", customization: DEFAULT_CUSTOMIZATION }));
      const j1 = (await j1P) as Extract<ServerToClientMessage, { type: "room_joined" }>;
      expect(j1.city).toBeDefined();

      const j2P = waitForMessage(c2, (m) => m.type === "room_joined");
      c2.send(JSON.stringify({ type: "join_room", roomCode: j1.roomCode, playerId: "p2", displayName: "Friend", customization: DEFAULT_CUSTOMIZATION }));
      const j2 = (await j2P) as Extract<ServerToClientMessage, { type: "room_joined" }>;
      expect(j2.city).toBeDefined();

      // P1 creates valid tea stall order; server computes price & broadcasts shared queue
      const orderAckP = waitForMessage(c1, (m) => m.type === "city_action_result" && m.action === "city_order_create");
      c1.send(JSON.stringify({ type: "city_order_create", requestId: "mp_req_1", vendorId: "v_adyar_chai", itemId: "it_ginger_tea", quantity: 2 }));
      const orderAck = (await orderAckP) as Extract<ServerToClientMessage, { type: "city_action_result" }>;
      expect(orderAck.ok).toBe(true);
      expect(orderAck.orderId).toBeDefined();

      // Duplicate requestId rejected
      const dupP = waitForMessage(c1, (m) => m.type === "city_action_result" && m.code === "DUPLICATE_ORDER");
      c1.send(JSON.stringify({ type: "city_order_create", requestId: "mp_req_1", vendorId: "v_adyar_chai", itemId: "it_ginger_tea", quantity: 2 }));
      await dupP;

      // P2 cannot collect P1's order
      const stealP = waitForMessage(c2, (m) => m.type === "city_action_result" && m.code === "NOT_OWNER");
      c2.send(JSON.stringify({ type: "city_order_collect", orderId: orderAck.orderId }));
      await stealP;

      // Food court seat conflict protection
      const seat1P = waitForMessage(c1, (m) => m.type === "city_action_result" && m.action === "city_seat_claim");
      c1.send(JSON.stringify({ type: "city_seat_claim", seatId: "fc_t1_s1" }));
      expect(((await seat1P) as Extract<ServerToClientMessage, { type: "city_action_result" }>).ok).toBe(true);

      const seatConflictP = waitForMessage(c2, (m) => m.type === "city_action_result" && m.code === "SEAT_CONFLICT");
      c2.send(JSON.stringify({ type: "city_seat_claim", seatId: "fc_t1_s1" }));
      await seatConflictP;

      // Boarding moving bus is rejected server-side
      const busMovP = waitForMessage(c1, (m) => m.type === "city_action_result" && m.code === "BUS_MOVING");
      c1.send(JSON.stringify({ type: "city_bus_board", destinationStopName: "School Junction Stop" }));
      await busMovP;

      // Idempotent activity reward claim
      const act1P = waitForMessage(c1, (m) => m.type === "city_action_result" && m.action === "city_activity_claim");
      c1.send(JSON.stringify({ type: "city_activity_claim", activityId: "dyn_m_chai" }));
      const act1 = (await act1P) as Extract<ServerToClientMessage, { type: "city_action_result" }>;
      expect(act1.ok).toBe(true);
      expect(act1.rewardXp).toBe(40);

      const actDupP = waitForMessage(c1, (m) => m.type === "city_action_result" && m.code === "ALREADY_CLAIMED");
      c1.send(JSON.stringify({ type: "city_activity_claim", activityId: "dyn_m_chai" }));
      await actDupP;

      // Disconnect P1 -> seat is freed for P2
      const leftP = waitForMessage(c2, (m) => m.type === "player_left" && m.playerId === "p1");
      c1.terminate();
      await leftP;

      const seat2P = waitForMessage(c2, (m) => m.type === "city_action_result" && m.action === "city_seat_claim" && m.ok);
      c2.send(JSON.stringify({ type: "city_seat_claim", seatId: "fc_t1_s1" }));
      await seat2P;
    } finally {
      c1.terminate();
      c2.terminate();
    }
  });
});
