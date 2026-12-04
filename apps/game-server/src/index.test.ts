import { afterAll, beforeAll, describe, expect, it } from "vitest";
import WebSocket from "ws";
import { createGameServer } from "./index";
import { DEFAULT_CUSTOMIZATION } from "@moon-paati/game-core";
import type { ServerToClientMessage } from "@moon-paati/shared-types";

function waitForMessage(ws: WebSocket, predicate: (msg: ServerToClientMessage) => boolean): Promise<ServerToClientMessage> {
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

describe("game-server multiplayer integration", () => {
  const PORT = 4099;
  let server: ReturnType<typeof createGameServer>;

  beforeAll(() => {
    server = createGameServer(PORT);
  });

  afterAll(async () => {
    await server.close();
  });

  it("creates a room, joins a second client, syncs movement, and completes cooperative mission", async () => {
    const c1 = new WebSocket(`ws://localhost:${PORT}`);
    const c2 = new WebSocket(`ws://localhost:${PORT}`);

    await Promise.all([
      new Promise<void>((res) => c1.once("open", () => res())),
      new Promise<void>((res) => c2.once("open", () => res())),
    ]);

    const joined1Promise = waitForMessage(c1, (m) => m.type === "room_joined");
    c1.send(
      JSON.stringify({
        type: "create_room",
        playerId: "p1",
        displayName: "Astro One",
        customization: DEFAULT_CUSTOMIZATION,
      })
    );
    const joined1 = (await joined1Promise) as Extract<ServerToClientMessage, { type: "room_joined" }>;
    expect(joined1.roomCode).toMatch(/^MP-[A-HJ-NP-Z2-9]{6}$/);

    const p2JoinedNotif = waitForMessage(c1, (m) => m.type === "player_joined");
    const joined2Promise = waitForMessage(c2, (m) => m.type === "room_joined");
    c2.send(
      JSON.stringify({
        type: "join_room",
        roomCode: joined1.roomCode,
        playerId: "p2",
        displayName: "Astro Two",
        customization: DEFAULT_CUSTOMIZATION,
      })
    );
    const joined2 = (await joined2Promise) as Extract<ServerToClientMessage, { type: "room_joined" }>;
    await p2JoinedNotif;
    expect(joined2.players.length).toBe(2);

    // Sync player 1 movement to player 2
    const p1MoveSeenByC2 = waitForMessage(c2, (m) => m.type === "player_state");
    c1.send(
      JSON.stringify({
        type: "player_update",
        position: { x: 3, y: 0, z: -2 },
        rotationY: 1.5,
        animation: "run",
      })
    );
    const moveMsg = (await p1MoveSeenByC2) as Extract<ServerToClientMessage, { type: "player_state" }>;
    expect(moveMsg.player.position.x).toBe(3);
    expect(moveMsg.player.animation).toBe("run");

    try {
      // Cooperative interactions
      const startAck = waitForMessage(c1, (m) => m.type === "world_state" && m.world.duoMissionActive);
      c1.send(JSON.stringify({ type: "world_interact", action: "start_duo_mission" }));
      await startAck;

      const repairAck = waitForMessage(c1, (m) => m.type === "world_state" && m.world.oxygenRepaired);
      c1.send(JSON.stringify({ type: "world_interact", action: "repair_oxygen" }));
      await repairAck;

      const prepAck = waitForMessage(c2, (m) => m.type === "world_state" && m.world.kitchenPrepDone);
      c2.send(JSON.stringify({ type: "world_interact", action: "prep_kitchen" }));
      await prepAck;

      const resultPromise = waitForMessage(c2, (m) => m.type === "duo_mission_result");
      c1.send(JSON.stringify({ type: "world_interact", action: "cook_kitchen" }));
      const result = (await resultPromise) as Extract<ServerToClientMessage, { type: "duo_mission_result" }>;

      expect(result.success).toBe(true);
      expect(result.rewardXp).toBe(300);
    } finally {
      c1.terminate();
      c2.terminate();
    }
  });
});
