"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DEFAULT_CUSTOMIZATION,
  MISSIONS,
  RECIPES,
  THUNGLISH_DIALOGUE,
  canCookRecipe,
} from "@moon-paati/game-core";
import type {
  AnimationState,
  RemotePlayerState,
  ServerToClientMessage,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";
import type { InteractableTarget } from "@/components/game/LunarSettlementScene";

const PlayCanvasWrapper = dynamic(() => import("@/components/game/PlayCanvasWrapper"), {
  ssr: false,
});
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { playSfx } from "@/lib/audio";
import { Users, MessageSquare, LogOut, Flame, CheckCircle2, Sparkles } from "lucide-react";

export default function PlayPage() {
  const queryClient = useQueryClient();
  const { data: meData, isLoading: meLoading } = useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return { user: null };
      return res.json();
    },
  });

  const user = meData?.user;
  const customization = user?.customization ?? DEFAULT_CUSTOMIZATION;
  const displayName = user?.displayName ?? "Guest Astronaut";

  // Game Mode & Lobby State
  const [gameStarted, setGameStarted] = useState(false);
  const [mode, setMode] = useState<"solo" | "duo">("solo");
  const [roomCodeInput, setRoomCodeInput] = useState("");
  const [activeRoomCode, setActiveRoomCode] = useState<string | null>(null);
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayerState[]>([]);
  const [worldState, setWorldState] = useState<SharedWorldState | null>(null);
  const [chatMessages, setChatMessages] = useState<{ id: string; senderName: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [wsError, setWsError] = useState("");
  const wsRef = useRef<WebSocket | null>(null);

  // Gameplay HUD & Modals
  const [nearTarget, setNearTarget] = useState<InteractableTarget | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState<number | null>(null);
  const [showCookingModal, setShowCookingModal] = useState(false);
  const [toast, setToast] = useState("");
  const [repairedLocal, setRepairedLocal] = useState(false);
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? "" : prev)), 4000);
  }, []);

  // Connect to authoritative game server for Duo Co-op
  const connectWs = useCallback(
    (action: "create" | "join", code?: string) => {
      setWsError("");
      const url = process.env.NEXT_PUBLIC_GAME_SERVER_URL || "ws://localhost:4001";
      const ws = new WebSocket(url);
      wsRef.current = ws;

      const playerId = user?.id || `guest_${Math.random().toString(36).slice(2, 8)}`;

      ws.onopen = () => {
        if (action === "create") {
          ws.send(JSON.stringify({ type: "create_room", playerId, displayName, customization }));
        } else {
          ws.send(
            JSON.stringify({
              type: "join_room",
              roomCode: code || roomCodeInput,
              playerId,
              displayName,
              customization,
            })
          );
        }
      };

      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data) as ServerToClientMessage;
        if (msg.type === "room_joined") {
          setActiveRoomCode(msg.roomCode);
          setWorldState(msg.world);
          setRemotePlayers(msg.players.filter((p) => p.playerId !== playerId));
          setMode("duo");
          setGameStarted(true);
          showToast(`Joined Duo Room ${msg.roomCode}!`);
        } else if (msg.type === "player_joined") {
          setRemotePlayers((prev) => [...prev.filter((p) => p.playerId !== msg.player.playerId), msg.player]);
          showToast(`${msg.player.displayName} landed in Sector 7!`);
        } else if (msg.type === "player_left") {
          setRemotePlayers((prev) => prev.filter((p) => p.playerId !== msg.playerId));
        } else if (msg.type === "player_state") {
          setRemotePlayers((prev) => {
            const idx = prev.findIndex((p) => p.playerId === msg.player.playerId);
            if (idx === -1) return [...prev, msg.player];
            const next = [...prev];
            next[idx] = msg.player;
            return next;
          });
        } else if (msg.type === "world_state") {
          setWorldState(msg.world);
          if (msg.eventText) showToast(msg.eventText);
        } else if (msg.type === "chat_broadcast") {
          setChatMessages((prev) => [...prev.slice(-18), { id: msg.id, senderName: msg.senderName, text: msg.text }]);
        } else if (msg.type === "duo_mission_result") {
          playSfx(msg.success ? "success" : "error");
          showToast(msg.message);
          if (msg.success && user) {
            fetch("/api/game/mission", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ isDuo: true }),
            }).then(() => queryClient.invalidateQueries({ queryKey: ["auth-me"] }));
          }
        } else if (msg.type === "error") {
          setWsError(msg.message);
          showToast(msg.message);
        }
      };

      ws.onerror = () => {
        setWsError("Could not reach multiplayer server (ws://localhost:4001). Start it with `npm run dev:server`.");
      };
    },
    [customization, displayName, queryClient, roomCodeInput, showToast, user]
  );

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const handlePlayerMoveSync = useCallback(
    (position: Vector3Tuple, rotationY: number, animation: AnimationState) => {
      if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
        wsRef.current.send(
          JSON.stringify({ type: "player_update", position, rotationY, animation })
        );
      }
    },
    [activeRoomCode]
  );

  const handleInteract = useCallback(
    async (target: InteractableTarget) => {
      if (target.kind === "paati") {
        playSfx("click");
        setDialogueIdx((prev) => (prev === null ? 0 : (prev + 1) % THUNGLISH_DIALOGUE.length));
        return;
      }
      if (target.kind === "stove") {
        playSfx("click");
        setShowCookingModal(true);
        return;
      }
      if (target.kind === "oxygen") {
        playSfx("success");
        setRepairedLocal(true);
        if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
          wsRef.current.send(JSON.stringify({ type: "world_interact", action: "repair_oxygen" }));
        } else {
          showToast("Oxygen Console repaired! Paati says: 'Super da, valve fix aayiduchu!'");
        }
        return;
      }
      if (target.kind === "ingredient" && target.itemId) {
        if (!user) {
          playSfx("collect");
          showToast(`Collected ${target.itemId}! (Log in to save to your pantry)`);
          return;
        }
        const res = await fetch("/api/game/collect", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ itemId: target.itemId, amount: 1 }),
        });
        if (res.ok) {
          playSfx("collect");
          showToast(`Collected ${target.label.replace("Harvest ", "").replace("Collect ", "")}!`);
          queryClient.invalidateQueries({ queryKey: ["auth-me"] });
        }
      }
    },
    [activeRoomCode, queryClient, showToast, user]
  );

  async function handleCookRecipe(recipeId: string) {
    if (!user) {
      showToast("Please log in to cook and save progress!");
      return;
    }
    const res = await fetch("/api/game/cook", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recipeId }),
    });
    const data = await res.json();
    if (!res.ok) {
      playSfx("error");
      showToast(data.error || "Cannot cook yet!");
      return;
    }
    playSfx("cook");
    setTimeout(() => playSfx("success"), 300);
    showToast(`Cooked ${data.cooked}! +${data.rewardXp} XP & +${data.rewardCoins} Coins!`);

    if (recipeId === "lunar_masala_dosa") {
      await fetch("/api/game/mission", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ missionId: "mission_01_first_dosa" }),
      });
    }
    queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    setShowCookingModal(false);
  }

  const invMap: Record<string, number> = {};
  if (user?.inventory) {
    for (const item of user.inventory) {
      invMap[item.itemId] = item.quantity;
    }
  }

  if (!gameStarted) {
    return (
      <main className="min-h-screen bg-[#070B14] pt-24 pb-16 px-6 flex items-center justify-center">
        <div className="max-w-3xl w-full bg-[#111726] border border-[#BDD6E6]/25 p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-condensed uppercase tracking-[0.24em] text-xs text-[#DE8435]">
                Sector 7 Airlock
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F4EFE6]">
                Launch MOON PAATI
              </h1>
            </div>
            <Link href="/" className="text-xs font-condensed uppercase text-[#BDD6E6] hover:text-[#DE8435]">
              Back to Home
            </Link>
          </div>

          {!meLoading && !user && (
            <div className="p-4 bg-[#DE8435]/10 border border-[#DE8435]/40 text-sm text-[#F4EFE6] flex flex-wrap items-center justify-between gap-3">
              <span>Playing as Guest. Log in to save inventory, XP, and mission rewards!</span>
              <Link href="/login" className="text-[#DE8435] font-bold underline">
                Login / Register
              </Link>
            </div>
          )}

          {wsError && (
            <div className="p-3 bg-[#E40712]/15 border border-[#E40712]/50 text-xs text-[#F4EFE6]">
              {wsError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#070B14] border border-[#BDD6E6]/20 p-6 space-y-4">
              <Sparkles className="w-7 h-7 text-[#DE8435]" />
              <h2 className="font-display text-xl font-bold text-[#F4EFE6]">Solo Adventure</h2>
              <p className="text-xs text-[#BDD6E6]/80 leading-relaxed">
                Explore Paati&apos;s Lunar Kitchen, Greenhouse, and Crater. Forage ingredients and
                complete Paati&apos;s Masala Dosa mission.
              </p>
              <ButtonDnd
                label="Start Solo"
                onClick={() => {
                  setMode("solo");
                  setGameStarted(true);
                }}
              />
            </div>

            <div className="bg-[#070B14] border border-[#BDD6E6]/20 p-6 space-y-4">
              <Users className="w-7 h-7 text-[#38BDF8]" />
              <h2 className="font-display text-xl font-bold text-[#F4EFE6]">Duo Co-op Room</h2>
              <p className="text-xs text-[#BDD6E6]/80 leading-relaxed">
                Create an authoritative MP-XXXXXX room or join a friend&apos;s code for synchronized
                co-op cooking &amp; repairs.
              </p>
              <button
                type="button"
                onClick={() => connectWs("create")}
                className="w-full py-2.5 bg-[#DE8435] text-[#070B14] font-condensed uppercase font-bold tracking-widest text-xs"
              >
                Create Duo Room
              </button>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="MP-7K9Q2X"
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  className="flex-1 bg-[#111726] border border-[#BDD6E6]/25 px-3 py-2 text-xs text-[#F4EFE6] uppercase"
                />
                <button
                  type="button"
                  onClick={() => connectWs("join")}
                  className="px-4 py-2 border border-[#BDD6E6]/35 text-xs font-condensed uppercase text-[#F4EFE6] hover:border-[#DE8435]"
                >
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-[#050811] select-none">
      {/* 3D R3F GAME CANVAS */}
      <PlayCanvasWrapper
        customization={customization}
        displayName={displayName}
        remotePlayers={remotePlayers}
        worldState={worldState}
        touchMove={touchMove}
        touchJump={touchJump}
        onNearTargetChange={setNearTarget}
        onInteract={handleInteract}
        onPlayerMoveSync={handlePlayerMoveSync}
      />

      {/* TOP HUD */}
      <div className="pointer-events-none fixed top-4 left-4 right-4 flex flex-wrap items-start justify-between gap-4 z-20">
        <div className="pointer-events-auto bg-[#070B14]/85 border border-[#BDD6E6]/25 px-4 py-2.5 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <span className="font-display font-bold text-[#DE8435]">{displayName}</span>
            {user && (
              <span className="font-condensed text-xs text-[#BDD6E6]">
                Lv.{user.level} • {user.xp} XP • {user.lunarCoins} Coins
              </span>
            )}
          </div>
          {mode === "duo" && activeRoomCode && (
            <div className="mt-1 flex items-center gap-3 text-xs font-mono text-[#4ADE80]">
              <span>ROOM: {activeRoomCode}</span>
              <span>Crew: {remotePlayers.length + 1}</span>
              {worldState?.duoMissionActive && (
                <span className="text-[#DE8435]">⏱ {worldState.duoMissionTimer}s</span>
              )}
            </div>
          )}
        </div>

        {/* Mission Tracker */}
        <div className="pointer-events-auto bg-[#070B14]/85 border border-[#BDD6E6]/25 px-4 py-2.5 max-w-xs backdrop-blur-md">
          <p className="font-condensed uppercase tracking-wider text-[11px] text-[#DE8435]">
            Active Mission: {MISSIONS[0].title}
          </p>
          <ul className="mt-1 space-y-0.5 text-[11px] text-[#BDD6E6]">
            <li>• Rice: {invMap["starlight_rice"] ?? 0}/1 | Curry: {invMap["moon_curry_leaves"] ?? 0}/1</li>
            <li>• Crater Onion: {invMap["crater_onion"] ?? 0}/1 | Stove: Cook Dosa</li>
            {repairedLocal && <li className="text-[#4ADE80]">✓ Oxygen Console Repaired</li>}
          </ul>
          {mode === "duo" && (
            <div className="mt-2 flex gap-2">
              <button
                type="button"
                onClick={() =>
                  wsRef.current?.send(JSON.stringify({ type: "world_interact", action: "start_duo_mission" }))
                }
                className="px-2 py-1 bg-[#DE8435] text-[#070B14] text-[10px] font-bold uppercase"
              >
                Start Duo Rescue
              </button>
              <button
                type="button"
                onClick={() =>
                  wsRef.current?.send(JSON.stringify({ type: "world_interact", action: "prep_kitchen" }))
                }
                className="px-2 py-1 border border-[#BDD6E6]/40 text-[#F4EFE6] text-[10px] uppercase"
              >
                Prep Kitchen
              </button>
              <button
                type="button"
                onClick={() =>
                  wsRef.current?.send(JSON.stringify({ type: "world_interact", action: "cook_kitchen" }))
                }
                className="px-2 py-1 bg-[#4ADE80] text-[#070B14] text-[10px] font-bold uppercase"
              >
                Finish Duo Cook
              </button>
            </div>
          )}
        </div>

        {/* Exit */}
        <div className="pointer-events-auto flex items-center gap-2">
          <Link
            href="/profile"
            className="px-3 py-2 bg-[#111726]/90 border border-[#BDD6E6]/30 text-xs font-condensed uppercase text-[#F4EFE6] hover:border-[#DE8435] flex items-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit
          </Link>
        </div>
      </div>

      {/* TOAST */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-30 bg-[#111726]/95 border border-[#DE8435] px-5 py-2.5 text-sm text-[#F4EFE6] shadow-2xl">
          {toast}
        </div>
      )}

      {/* PROXIMITY INTERACTION PROMPT */}
      {nearTarget && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => handleInteract(nearTarget)}
            className="px-5 py-2.5 bg-[#111726]/95 border border-[#DE8435] text-sm font-condensed uppercase tracking-widest text-[#F4EFE6] shadow-[0_0_20px_rgba(222,132,53,0.4)] hover:bg-[#DE8435] hover:text-[#070B14] transition-colors"
          >
            [E] {nearTarget.label}
          </button>
        </div>
      )}

      {/* PAATI THUNGLISH DIALOGUE MODAL */}
      {dialogueIdx !== null && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[92%] max-w-xl bg-[#111726]/95 border border-[#DE8435] p-5 z-30 shadow-2xl">
          <div className="flex justify-between items-center mb-2">
            <span className="font-display font-bold text-[#DE8435]">PAATI</span>
            <button
              type="button"
              onClick={() => setDialogueIdx(null)}
              className="text-xs text-[#BDD6E6] hover:text-white"
            >
              Close [X]
            </button>
          </div>
          <p className="text-base text-[#F4EFE6] font-medium">
            {THUNGLISH_DIALOGUE[dialogueIdx].thunglish}
          </p>
          <p className="text-xs text-[#BDD6E6]/75 mt-1 italic">
            ({THUNGLISH_DIALOGUE[dialogueIdx].english})
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDialogueIdx((dialogueIdx + 1) % THUNGLISH_DIALOGUE.length)}
              className="px-3 py-1 bg-[#DE8435] text-[#070B14] text-xs font-condensed uppercase font-bold"
            >
              Next Line
            </button>
          </div>
        </div>
      )}

      {/* COOKING MODAL */}
      {showCookingModal && (
        <div className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-[#DE8435] max-w-lg w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-display text-2xl font-bold text-[#F4EFE6] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#DE8435]" /> Paati&apos;s Lunar Stove
              </h2>
              <button
                type="button"
                onClick={() => setShowCookingModal(false)}
                className="text-xs text-[#BDD6E6]"
              >
                Close
              </button>
            </div>
            <div className="space-y-3">
              {RECIPES.map((recipe) => {
                const check = canCookRecipe(recipe, invMap);
                return (
                  <div
                    key={recipe.id}
                    className="bg-[#070B14] border border-[#BDD6E6]/20 p-4 flex items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-display font-bold text-[#F4EFE6]">{recipe.name}</p>
                      <p className="text-xs text-[#BDD6E6]/75">{recipe.description}</p>
                      <p className="text-[11px] text-[#DE8435] mt-1">
                        Needs:{" "}
                        {Object.entries(recipe.ingredients)
                          .map(([k, v]) => `${k.replace(/_/g, " ")} (${invMap[k] ?? 0}/${v})`)
                          .join(", ")}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!check.ok}
                      onClick={() => handleCookRecipe(recipe.id)}
                      className="px-4 py-2 bg-[#DE8435] disabled:bg-slate-700 disabled:text-slate-400 text-[#070B14] font-condensed uppercase font-bold text-xs shrink-0 flex items-center gap-1"
                    >
                      {check.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                      Cook
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DUO CHAT BOX */}
      {mode === "duo" && (
        <div className="fixed bottom-4 left-4 w-72 bg-[#070B14]/85 border border-[#BDD6E6]/25 p-3 z-20 hidden sm:block">
          <div className="flex items-center gap-1.5 text-[11px] font-condensed uppercase text-[#DE8435] mb-1.5">
            <MessageSquare className="w-3.5 h-3.5" /> Crew Comms
          </div>
          <div className="h-24 overflow-y-auto space-y-1 text-xs mb-2">
            {chatMessages.map((m) => (
              <div key={m.id}>
                <span className="text-[#DE8435] font-semibold">{m.senderName}: </span>
                <span className="text-[#F4EFE6]">{m.text}</span>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!chatInput.trim() || wsRef.current?.readyState !== WebSocket.OPEN) return;
              wsRef.current.send(JSON.stringify({ type: "chat_message", text: chatInput }));
              setChatInput("");
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Say something..."
              className="flex-1 bg-[#111726] border border-[#BDD6E6]/20 px-2 py-1 text-xs text-[#F4EFE6]"
            />
            <button type="submit" className="px-2.5 py-1 bg-[#DE8435] text-[#070B14] text-xs font-bold">
              Send
            </button>
          </form>
        </div>
      )}

      {/* MOBILE TOUCH CONTROLS */}
      <div className="fixed bottom-5 left-5 z-20 sm:hidden grid grid-cols-3 gap-1 w-28 h-28">
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 0, z: -1 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/30 text-white text-xs"
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: -1, z: 0 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/30 text-white text-xs"
        >
          ◀
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 1, z: 0 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/30 text-white text-xs"
        >
          ▶
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 0, z: 1 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/30 text-white text-xs"
        >
          ▼
        </button>
        <div />
      </div>

      <div className="fixed bottom-6 right-5 z-20 sm:hidden flex gap-2">
        <button
          type="button"
          onTouchStart={() => setTouchJump(true)}
          onTouchEnd={() => setTouchJump(false)}
          className="px-4 py-3 bg-[#111726]/85 border border-[#BDD6E6]/40 text-xs font-condensed uppercase text-white"
        >
          Jump
        </button>
      </div>
    </div>
  );
}
