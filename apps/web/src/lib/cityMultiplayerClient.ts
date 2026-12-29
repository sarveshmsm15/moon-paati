/**
 * Phase 13G — Reusable Browser WebSocket Multiplayer Client
 * Reads NEXT_PUBLIC_GAME_SERVER_URL safely (no hardcoded prod endpoints or secrets).
 * Supports exponential backoff reconnect with jitter, strict state machine,
 * duplicate-listener prevention, and clean offline/solo fallback.
 */

import { DEFAULT_CUSTOMIZATION } from "@moon-paati/game-core";
import type {
  ClientToServerMessage,
  RemotePlayerState,
  ServerToClientMessage,
} from "@moon-paati/shared-types";

export type MpConnectionState =
  | "disconnected"
  | "offline"
  | "connecting"
  | "connected"
  | "joining_room"
  | "in_room"
  | "reconnecting"
  | "failed";

export function validateGameServerUrl(raw?: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const u = new URL(trimmed);
    if (u.protocol !== "ws:" && u.protocol !== "wss:") return null;
    return u.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

export function computeReconnectDelayMs(attempt: number): number {
  const base = Math.min(15000, 1000 * Math.pow(2, Math.max(0, attempt)));
  const jitter = Math.floor(Math.random() * 450);
  return base + jitter;
}

export type MpEventHandler = (msg: ServerToClientMessage) => void;
export type MpStateHandler = (state: MpConnectionState, detail?: string) => void;

export class CityMultiplayerClient {
  private ws: WebSocket | null = null;
  private url: string | null = null;
  private state: MpConnectionState = "disconnected";
  private roomCode: string | null = null;
  private playerId: string = "";
  private displayName: string = "Rex";
  private reconnectAttempt = 0;
  private maxReconnectAttempts = 6;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private intentionalClose = false;
  private msgHandlers = new Set<MpEventHandler>();
  private stateHandlers = new Set<MpStateHandler>();
  private lastMoveSentAt = 0;

  constructor(rawUrl?: string | null) {
    this.url = validateGameServerUrl(rawUrl ?? (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_GAME_SERVER_URL : null));
  }

  public getConfiguredUrl(): string | null {
    return this.url;
  }

  public getState(): MpConnectionState {
    return this.state;
  }

  public getRoomCode(): string | null {
    return this.roomCode;
  }

  public onMessage(handler: MpEventHandler): () => void {
    this.msgHandlers.add(handler);
    return () => this.msgHandlers.delete(handler);
  }

  public onStateChange(handler: MpStateHandler): () => void {
    this.stateHandlers.add(handler);
    return () => this.stateHandlers.delete(handler);
  }

  private setState(next: MpConnectionState, detail?: string) {
    this.state = next;
    for (const h of this.stateHandlers) h(next, detail);
  }

  public connect(playerId: string, displayName: string): boolean {
    this.playerId = playerId;
    this.displayName = displayName;
    if (!this.url) {
      this.setState("offline", "NEXT_PUBLIC_GAME_SERVER_URL not configured — running in Solo mode.");
      return false;
    }
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return true;
    }
    this.intentionalClose = false;
    this.setState(this.reconnectAttempt > 0 ? "reconnecting" : "connecting");

    try {
      const ws = new WebSocket(this.url);
      this.ws = ws;

      ws.onopen = () => {
        this.reconnectAttempt = 0;
        this.setState("connected");
        // Automatically rejoin room on reconnect
        if (this.roomCode) {
          this.joinRoom(this.roomCode);
        }
      };

      ws.onmessage = (ev) => {
        let msg: ServerToClientMessage;
        try {
          msg = JSON.parse(String(ev.data)) as ServerToClientMessage;
        } catch {
          return;
        }
        if (msg.type === "room_joined") {
          this.roomCode = msg.roomCode;
          this.setState("in_room", msg.roomCode);
        }
        for (const h of this.msgHandlers) h(msg);
      };

      ws.onerror = () => {
        // onclose will trigger backoff/offline cleanly
      };

      ws.onclose = () => {
        this.ws = null;
        if (this.intentionalClose) {
          this.setState("disconnected");
          return;
        }
        if (this.reconnectAttempt < this.maxReconnectAttempts) {
          const delay = computeReconnectDelayMs(this.reconnectAttempt++);
          this.setState("reconnecting", `Retry ${this.reconnectAttempt}/${this.maxReconnectAttempts}`);
          this.reconnectTimer = setTimeout(() => this.connect(this.playerId, this.displayName), delay);
        } else {
          this.setState("failed", "Unable to reach multiplayer server. Playing Solo.");
        }
      };

      return true;
    } catch {
      this.setState("failed", "WebSocket connection failed.");
      return false;
    }
  }

  public send(msg: ClientToServerMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  public createRoom(): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.setState("joining_room");
    return this.send({
      type: "create_room",
      playerId: this.playerId,
      displayName: this.displayName,
      customization: DEFAULT_CUSTOMIZATION,
    });
  }

  public joinRoom(roomCode: string): boolean {
    const clean = roomCode.trim().toUpperCase();
    if (!clean || !this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    this.setState("joining_room");
    return this.send({
      type: "join_room",
      roomCode: clean,
      playerId: this.playerId,
      displayName: this.displayName,
      customization: DEFAULT_CUSTOMIZATION,
    });
  }

  public leaveRoom(): void {
    this.send({ type: "leave_room" });
    this.roomCode = null;
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.setState("connected");
    }
  }

  public sendMovement(state: {
    x: number;
    y: number;
    z: number;
    rotationY: number;
    animation: RemotePlayerState["animation"];
  }): void {
    const now = performance.now();
    if (now - this.lastMoveSentAt < 65) return; // max ~15Hz from browser
    this.lastMoveSentAt = now;
    this.send({
      type: "player_update",
      position: { x: state.x, y: state.y, z: state.z },
      rotationY: state.rotationY,
      animation: state.animation,
    });
  }

  public disconnect(): void {
    this.intentionalClose = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.roomCode = null;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.setState("disconnected");
  }
}
