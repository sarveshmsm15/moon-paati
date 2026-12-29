import http from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import type {
  ClientToServerMessage,
  RemotePlayerState,
  ServerToClientMessage,
  SharedWorldState,
} from "@moon-paati/shared-types";
import {
  DEFAULT_CUSTOMIZATION,
  DYNAMIC_CITY_MISSIONS,
  FOOD_COURT_SEATS,
  boardCityBus,
  claimSeat,
  collectCityFoodOrder,
  createCityFoodOrder,
  createInitialCitySyncRuntime,
  exitCityBus,
  generateRoomCode,
  isValidRoomCode,
  releasePlayerSeats,
  setCityBusDestination,
  stepCitySyncRuntime,
  toCitySyncSnapshot,
  validateCoopRoleAction,
  type CitySyncRuntime,
  type CoopRoleId,
} from "@moon-paati/game-core";
import { CityActivityStore } from "./persistence";

interface ConnectedClient {
  ws: WebSocket;
  playerId: string;
  roomCode: string | null;
  lastChatAt: number;
  interactWindowStart: number;
  interactCount: number;
  lastCreateAt: number;
  lastMoveBroadcastAt: number;
}

const VALID_PLAYER_ID = /^[a-zA-Z0-9_-]{2,64}$/;
const MAX_COORD = 1250;
const MOVE_BROADCAST_MIN_MS = 50; // 20Hz max per-player snapshot broadcast
function isFiniteCoord(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= MAX_COORD;
}

interface Room {
  code: string;
  hostId: string;
  players: Map<string, RemotePlayerState>;
  clients: Map<string, ConnectedClient>;
  world: SharedWorldState;
  city: CitySyncRuntime;
  timerInterval?: ReturnType<typeof setInterval>;
  cityInterval?: ReturnType<typeof setInterval>;
}

function createInitialWorld(): SharedWorldState {
  return {
    oxygenRepaired: false,
    greenhouseUnlocked: false,
    collectedNodeIds: [],
    kitchenPrepDone: false,
    kitchenCookDone: false,
    duoMissionActive: false,
    duoMissionTimer: 120,
    duoMissionCompleted: false,
  };
}

function parseAllowedOrigins(raw?: string): Set<string> {
  const defaults = [
    "https://sarveshmsm15.github.io",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
  ];
  const set = new Set<string>(defaults);
  if (raw) {
    for (const part of raw.split(",")) {
      const clean = part.trim().replace(/\/$/, "");
      if (clean && clean !== "*") set.add(clean);
    }
  }
  return set;
}

export function createGameServer(
  port = Number(process.env.PORT || process.env.GAME_SERVER_PORT || 4001),
  options?: { storePath?: string; allowedOrigins?: string }
) {
  const allowedOrigins = parseAllowedOrigins(options?.allowedOrigins ?? process.env.ALLOWED_ORIGIN);
  const rooms = new Map<string, Room>();
  const clientMap = new Map<WebSocket, ConnectedClient>();
  const activityStore = new CityActivityStore(options?.storePath);
  const startedAtMs = Date.now();

  const server = http.createServer((req, res) => {
    const reqUrl = (req.url || "/").split("?")[0];
    if (req.method === "GET" && (reqUrl === "/health" || reqUrl === "/")) {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(
        JSON.stringify({
          ok: true,
          status: "ready",
          version: "0.1.0",
          protocolVersion: "13h",
          activeRooms: rooms.size,
          uptimeSec: Math.floor((Date.now() - startedAtMs) / 1000),
        })
      );
      return;
    }
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: false, error: "Not found" }));
  });

  const wss = new WebSocketServer({
    server,
    maxPayload: 8192,
    verifyClient: ({ origin }, cb) => {
      // Allow non-browser clients/tests without an Origin header; enforce strict allowlist for browsers
      if (!origin) {
        cb(true);
        return;
      }
      const norm = origin.replace(/\/$/, "");
      if (allowedOrigins.has(norm)) {
        cb(true);
      } else {
        cb(false, 403, "Origin not allowed");
      }
    },
  });

  server.listen(port);

  function send(ws: WebSocket, msg: ServerToClientMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  function broadcast(room: Room, msg: ServerToClientMessage, excludePlayerId?: string) {
    for (const [pid, client] of room.clients.entries()) {
      if (pid !== excludePlayerId) {
        send(client.ws, msg);
      }
    }
  }

  function cleanupClient(client: ConnectedClient) {
    if (!client.roomCode) return;
    const room = rooms.get(client.roomCode);
    if (!room) return;

    room.players.delete(client.playerId);
    room.clients.delete(client.playerId);
    // Clean up Phase 13F shared seats & bus passenger attachment safely
    releasePlayerSeats(room.city.foodCourtSeats, client.playerId);
    exitCityBus(room.city.bus, client.playerId);
    client.roomCode = null;

    if (room.players.size === 0) {
      if (room.timerInterval) clearInterval(room.timerInterval);
      if (room.cityInterval) clearInterval(room.cityInterval);
      rooms.delete(room.code);
      return;
    }

    let newHostId: string | undefined;
    if (room.hostId === client.playerId) {
      const nextHost = room.players.keys().next().value;
      if (nextHost) {
        room.hostId = nextHost;
        newHostId = nextHost;
      }
    }

    broadcast(room, {
      type: "player_left",
      playerId: client.playerId,
      newHostId,
    });
  }

  wss.on("connection", (ws) => {
    const client: ConnectedClient = {
      ws,
      playerId: "",
      roomCode: null,
      lastChatAt: 0,
      interactWindowStart: 0,
      interactCount: 0,
      lastCreateAt: 0,
      lastMoveBroadcastAt: 0,
    };
    clientMap.set(ws, client);

    ws.on("message", (raw) => {
      let msg: ClientToServerMessage;
      try {
        msg = JSON.parse(raw.toString()) as ClientToServerMessage;
      } catch {
        send(ws, { type: "error", code: "BAD_JSON", message: "Invalid JSON payload" });
        return;
      }

      if (msg.type === "create_room") {
        const now = Date.now();
        if (now - client.lastCreateAt < 1500) {
          send(ws, { type: "error", code: "RATE_LIMIT", message: "Please wait before creating another room." });
          return;
        }
        client.lastCreateAt = now;
        if (typeof msg.playerId !== "string" || !VALID_PLAYER_ID.test(msg.playerId)) {
          send(ws, { type: "error", code: "INVALID_PLAYER_ID", message: "Invalid player ID format." });
          return;
        }
        cleanupClient(client);
        let code = generateRoomCode();
        while (rooms.has(code)) {
          code = generateRoomCode();
        }
        client.playerId = msg.playerId;
        client.roomCode = code;

        const playerState: RemotePlayerState = {
          playerId: msg.playerId,
          displayName: String(msg.displayName || "Astronaut").trim().slice(0, 24) || "Astronaut",
          position: { x: 0, y: 0, z: 4 },
          rotationY: 0,
          animation: "idle",
          customization: msg.customization ?? DEFAULT_CUSTOMIZATION,
        };

        const room: Room = {
          code,
          hostId: msg.playerId,
          players: new Map([[msg.playerId, playerState]]),
          clients: new Map([[msg.playerId, client]]),
          world: createInitialWorld(),
          city: createInitialCitySyncRuntime(),
        };
        room.cityInterval = setInterval(() => {
          if (room.clients.size === 0) return;
          stepCitySyncRuntime(room.city, 1.0);
          broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        }, 1000);
        rooms.set(code, room);

        send(ws, {
          type: "room_joined",
          roomCode: code,
          hostId: room.hostId,
          players: Array.from(room.players.values()),
          world: room.world,
          city: toCitySyncSnapshot(room.city),
        });
        return;
      }

      if (msg.type === "join_room") {
        if (typeof msg.playerId !== "string" || !VALID_PLAYER_ID.test(msg.playerId)) {
          send(ws, { type: "error", code: "INVALID_PLAYER_ID", message: "Invalid player ID format." });
          return;
        }
        const normalized = String(msg.roomCode || "").trim().toUpperCase();
        if (!isValidRoomCode(normalized)) {
          send(ws, { type: "error", code: "INVALID_CODE", message: "Invalid room code format." });
          return;
        }
        const room = rooms.get(normalized);
        if (!room) {
          send(ws, { type: "error", code: "ROOM_NOT_FOUND", message: "Room not found." });
          return;
        }
        const existingOwner = room.clients.get(msg.playerId);
        if (existingOwner && existingOwner.ws !== ws) {
          send(ws, { type: "error", code: "PLAYER_ID_TAKEN", message: "Player ID already active in room." });
          return;
        }
        if (room.players.size >= 4 && !room.players.has(msg.playerId)) {
          send(ws, { type: "error", code: "ROOM_FULL", message: "Room is full." });
          return;
        }

        cleanupClient(client);
        client.playerId = msg.playerId;
        client.roomCode = normalized;

        const playerState: RemotePlayerState = {
          playerId: msg.playerId,
          displayName: String(msg.displayName || "Astronaut").trim().slice(0, 24) || "Astronaut",
          position: { x: 2, y: 0, z: 4 },
          rotationY: 0,
          animation: "idle",
          customization: msg.customization ?? DEFAULT_CUSTOMIZATION,
        };

        room.players.set(msg.playerId, playerState);
        room.clients.set(msg.playerId, client);

        send(ws, {
          type: "room_joined",
          roomCode: normalized,
          hostId: room.hostId,
          players: Array.from(room.players.values()),
          world: room.world,
          city: toCitySyncSnapshot(room.city),
        });

        broadcast(room, { type: "player_joined", player: playerState }, msg.playerId);
        return;
      }

      if (!client.roomCode) return;
      const room = rooms.get(client.roomCode);
      if (!room) return;

      if (msg.type === "player_update") {
        const existing = room.players.get(client.playerId);
        if (!existing) return;
        const pos = msg.position;
        if (
          !pos ||
          !isFiniteCoord(pos.x) ||
          !isFiniteCoord(pos.y) ||
          !isFiniteCoord(pos.z) ||
          typeof msg.rotationY !== "number" ||
          !Number.isFinite(msg.rotationY)
        ) {
          return;
        }
        const dx = Math.abs(pos.x - existing.position.x);
        const dy = Math.abs(pos.y - existing.position.y);
        const dz = Math.abs(pos.z - existing.position.z);
        const dRot = Math.abs(msg.rotationY - existing.rotationY);
        const animChanged = msg.animation !== existing.animation;
        const carryNext = typeof msg.carryingItem === "string" ? msg.carryingItem.slice(0, 48) : null;
        const carryChanged = carryNext !== existing.carryingItem;
        const deltaSignificant = dx > 0.06 || dy > 0.06 || dz > 0.06 || dRot > 0.04 || animChanged || carryChanged;
        if (!deltaSignificant) return;

        existing.position = { x: pos.x, y: pos.y, z: pos.z };
        existing.rotationY = msg.rotationY;
        existing.animation = msg.animation;
        existing.carryingItem = carryNext;

        const now = Date.now();
        if (animChanged || carryChanged || now - client.lastMoveBroadcastAt >= MOVE_BROADCAST_MIN_MS) {
          client.lastMoveBroadcastAt = now;
          broadcast(room, { type: "player_state", player: existing }, client.playerId);
        }
        return;
      }

      if (msg.type === "world_interact") {
        const now = Date.now();
        if (now - client.interactWindowStart >= 1000) {
          client.interactWindowStart = now;
          client.interactCount = 1;
        } else {
          client.interactCount += 1;
          if (client.interactCount > 15) {
            send(ws, { type: "error", code: "RATE_LIMIT", message: "Too many actions. Please slow down." });
            return;
          }
        }
        const actor = room.players.get(client.playerId);
        const actorName = actor?.displayName ?? "Astronaut";
        let eventText = "";

        if (msg.action === "start_duo_mission") {
          const maybeRole = (msg as { role?: CoopRoleId }).role;
          if (maybeRole && !validateCoopRoleAction(maybeRole, "authorize_launch")) {
            send(ws, {
              type: "error",
              code: "ROLE_DENIED",
              message: `Role '${maybeRole}' cannot start duo mission (requires Mission Commander).`,
            });
            return;
          }
          room.world = {
            ...createInitialWorld(),
            duoMissionActive: true,
            duoMissionTimer: 120,
          };
          eventText = `${actorName} started Duo Co-op: Oxygen & Masala Dosa Rescue!`;
          if (room.timerInterval) clearInterval(room.timerInterval);
          room.timerInterval = setInterval(() => {
            if (!room.world.duoMissionActive || room.world.duoMissionCompleted) return;
            room.world.duoMissionTimer -= 1;
            if (room.world.duoMissionTimer <= 0) {
              room.world.duoMissionActive = false;
              if (room.timerInterval) clearInterval(room.timerInterval);
              broadcast(room, {
                type: "duo_mission_result",
                success: false,
                rewardXp: 0,
                rewardCoins: 0,
                message: "Time ran out! Paati says: 'Dei, next time rocket speed-la samayal pannunga!'",
              });
            }
          }, 1000);
        } else if (msg.action === "repair_oxygen") {
          const maybeRole = (msg as { role?: CoopRoleId }).role;
          if (maybeRole && !validateCoopRoleAction(maybeRole, "repair_fault")) {
            send(ws, {
              type: "error",
              code: "ROLE_DENIED",
              message: `Role '${maybeRole}' cannot execute repair_oxygen (requires Systems Engineer).`,
            });
            return;
          }
          room.world.oxygenRepaired = true;
          room.world.greenhouseUnlocked = true;
          eventText = `${actorName} repaired the Oxygen Console! Greenhouse storage unlocked!`;
        } else if (msg.action === "collect_node" && msg.targetId) {
          if (!room.world.collectedNodeIds.includes(msg.targetId)) {
            room.world.collectedNodeIds.push(msg.targetId);
            eventText = `${actorName} collected ${msg.targetId}!`;
          }
        } else if (msg.action === "prep_kitchen") {
          room.world.kitchenPrepDone = true;
          eventText = `${actorName} prepped spices & batter in Paati's Kitchen!`;
        } else if (msg.action === "cook_kitchen") {
          if (room.world.oxygenRepaired && room.world.kitchenPrepDone) {
            room.world.kitchenCookDone = true;
            room.world.duoMissionCompleted = true;
            room.world.duoMissionActive = false;
            if (room.timerInterval) clearInterval(room.timerInterval);
            eventText = `${actorName} finished cooking the Duo Lunar Feast!`;
            broadcast(room, {
              type: "world_state",
              world: room.world,
              actorName,
              eventText,
            });
            broadcast(room, {
              type: "duo_mission_result",
              success: true,
              rewardXp: 300,
              rewardCoins: 125,
              message: "Super duo teamwork! Paati awarded 300 XP & 125 Lunar Coins!",
            });
            return;
          } else {
            send(ws, {
              type: "error",
              code: "PREREQ_MISSING",
              message: "Need Oxygen repaired and Kitchen Prep done before cooking!",
            });
            return;
          }
        }

        broadcast(room, { type: "world_state", world: room.world, actorName, eventText });
        return;
      }

      if (msg.type === "chat_message") {
        const now = Date.now();
        if (now - client.lastChatAt < 500) {
          send(ws, { type: "error", code: "RATE_LIMIT", message: "Slow down! Chat rate limit." });
          return;
        }
        client.lastChatAt = now;
        const sender = room.players.get(client.playerId);
        const cleanText = msg.text.trim().slice(0, 160);
        if (!cleanText && !msg.emote) return;

        broadcast(room, {
          type: "chat_broadcast",
          id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
          senderId: client.playerId,
          senderName: sender?.displayName ?? "Astronaut",
          text: cleanText,
          emote: msg.emote,
          timestamp: now,
        });
        return;
      }

      if (msg.type === "city_order_create") {
        const now = Date.now();
        if (now - client.interactWindowStart > 1000) {
          client.interactWindowStart = now;
          client.interactCount = 0;
        }
        if (++client.interactCount > 10) {
          send(ws, { type: "city_action_result", ok: false, action: "city_order_create", code: "RATE_LIMIT", message: "Too many requests." });
          return;
        }
        const actor = room.players.get(client.playerId);
        const res = createCityFoodOrder({
          existingOrders: room.city.orders,
          processedRequestIds: room.city.processedRequestIds,
          requestId: String(msg.requestId || ""),
          vendorId: String(msg.vendorId || ""),
          playerId: client.playerId,
          playerName: actor?.displayName ?? "Rex",
          itemId: String(msg.itemId || ""),
          quantity: Number(msg.quantity),
          worldHour: room.city.clock.hour,
          nowMs: now,
        });
        if (!res.ok) {
          send(ws, { type: "city_action_result", ok: false, action: "city_order_create", code: res.errorCode, message: res.error });
          return;
        }
        send(ws, { type: "city_action_result", ok: true, action: "city_order_create", orderId: res.order?.orderId, message: `Order placed for ${res.order?.itemName} (₹${res.order?.totalPriceInr}).` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city), actorName: actor?.displayName, eventText: `${actor?.displayName ?? "Player"} ordered ${res.order?.itemName}` });
        return;
      }

      if (msg.type === "city_order_collect") {
        const res = collectCityFoodOrder(room.city.orders, String(msg.orderId || ""), client.playerId);
        if (!res.ok) {
          send(ws, { type: "city_action_result", ok: false, action: "city_order_collect", code: res.errorCode, message: res.error });
          return;
        }
        if (res.order) {
          activityStore.recordCollectedOrder(client.playerId, res.order.orderId, res.order.itemId, res.order.quantity);
        }
        send(ws, { type: "city_action_result", ok: true, action: "city_order_collect", orderId: res.order?.orderId, message: `Collected ${res.order?.itemName}!` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_seat_claim") {
        const res = claimSeat(room.city.foodCourtSeats, FOOD_COURT_SEATS, String(msg.seatId || ""), client.playerId);
        if (!res.ok) {
          send(ws, { type: "city_action_result", ok: false, action: "city_seat_claim", code: "SEAT_CONFLICT", message: res.error });
          return;
        }
        send(ws, { type: "city_action_result", ok: true, action: "city_seat_claim", message: `Seated at ${res.seatId}.` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_seat_release") {
        releasePlayerSeats(room.city.foodCourtSeats, client.playerId);
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_bus_board") {
        const actor = room.players.get(client.playerId);
        const res = boardCityBus(room.city.bus, client.playerId, actor?.displayName ?? "Rex", msg.destinationStopName);
        if (!res.ok) {
          send(ws, { type: "city_action_result", ok: false, action: "city_bus_board", code: res.errorCode, message: res.error });
          return;
        }
        send(ws, { type: "city_action_result", ok: true, action: "city_bus_board", message: `Boarded bus — seat ${res.passenger?.seatId}.` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_bus_destination") {
        const res = setCityBusDestination(room.city.bus, client.playerId, String(msg.destinationStopName || ""));
        if (!res.ok) {
          send(ws, { type: "city_action_result", ok: false, action: "city_bus_destination", code: res.errorCode, message: res.error });
          return;
        }
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_bus_exit") {
        const wasOnBus = room.city.bus.passengers.some((p) => p.playerId === client.playerId);
        const res = exitCityBus(room.city.bus, client.playerId);
        if (wasOnBus) activityStore.recordBusTrip(client.playerId);
        send(ws, { type: "city_action_result", ok: true, action: "city_bus_exit", message: `Exited at ${res.stopName}.` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "city_activity_claim") {
        const activityId = String(msg.activityId || "");
        const mission = DYNAMIC_CITY_MISSIONS.find((m) => m.id === activityId);
        if (!mission) {
          send(ws, { type: "city_action_result", ok: false, action: "city_activity_claim", code: "UNKNOWN_ACTIVITY", message: "Unknown activity." });
          return;
        }
        const claimKey = `${activityId}:${client.playerId}`;
        if (room.city.claimedActivityRewards.has(claimKey) || !activityStore.recordRewardClaim(client.playerId, activityId)) {
          room.city.claimedActivityRewards.add(claimKey);
          send(ws, { type: "city_action_result", ok: false, action: "city_activity_claim", code: "ALREADY_CLAIMED", message: "Reward already claimed." });
          return;
        }
        room.city.claimedActivityRewards.add(claimKey);
        send(ws, { type: "city_action_result", ok: true, action: "city_activity_claim", rewardXp: mission.rewardXp, message: `Awarded ${mission.rewardXp} XP for ${mission.title}!` });
        broadcast(room, { type: "city_state", city: toCitySyncSnapshot(room.city) });
        return;
      }

      if (msg.type === "leave_room") {
        cleanupClient(client);
      }
    });

    ws.on("close", () => {
      cleanupClient(client);
      clientMap.delete(ws);
    });
  });

  return {
    wss,
    httpServer: server,
    rooms,
    close: () =>
      new Promise<void>((resolve) => {
        for (const room of rooms.values()) {
          if (room.timerInterval) clearInterval(room.timerInterval);
          if (room.cityInterval) clearInterval(room.cityInterval);
        }
        wss.close(() => {
          server.close(() => resolve());
        });
      }),
  };
}

if (process.argv[1]?.endsWith("index.ts") || process.argv[1]?.endsWith("index.js")) {
  const port = Number(process.env.PORT || process.env.GAME_SERVER_PORT || 4001);
  const instance = createGameServer(port);
  console.log(`[MOON PAATI] Authoritative Game Server listening on :${port} (health: /health)`);
  const shutdown = () => {
    instance.close().then(() => process.exit(0));
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}
