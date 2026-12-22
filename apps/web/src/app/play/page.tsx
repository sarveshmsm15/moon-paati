"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAssetPath } from "@/lib/assetPath";
import {
  DEFAULT_CUSTOMIZATION,
  INGREDIENT_CATALOG,
  MISSIONS,
  RECIPES,
  THUNGLISH_DIALOGUE,
  canCookRecipe,
  createInitialAliens,
} from "@moon-paati/game-core";
import type {
  AlienEnemyState,
  AnimationState,
  RemotePlayerState,
  ServerToClientMessage,
  SharedWorldState,
  Vector3Tuple,
} from "@moon-paati/shared-types";
import {
  WORLD_INTERACTABLES,
  type InteractableTarget,
} from "@/components/game/LunarSettlementScene";
import { Minimap } from "@/components/game/Minimap";
import { ButtonDnd } from "@/components/ui/ButtonDnd";
import { playSfx } from "@/lib/audio";
import {
  Users,
  MessageSquare,
  LogOut,
  Flame,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Heart,
} from "lucide-react";

const PlayCanvasWrapper = dynamic(() => import("@/components/game/PlayCanvasWrapper"), {
  ssr: false,
});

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
  const [heroChoice, setHeroChoice] = useState<"arjun" | "ananya">("arjun");
  const displayName = user?.displayName ?? (heroChoice === "arjun" ? "Astronaut Arjun" : "Astronaut Ananya");
  const effectiveDisplayName = displayName;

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

  // Player Combat, Position & World State
  const [playerHp, setPlayerHp] = useState(100);
  const [playerEnergy, setPlayerEnergy] = useState(100);
  const [playerPos, setPlayerPos] = useState<Vector3Tuple>({ x: 0, y: 0, z: 2 });
  const [playerRotY, setPlayerRotY] = useState(Math.PI);
  const [aliens, setAliens] = useState<AlienEnemyState[]>(() => createInitialAliens());
  const [stunSeq, setStunSeq] = useState(0);
  const [guestInventory, setGuestInventory] = useState<Record<string, number>>({ health_kit: 1 });
  const [selectedSlot, setSelectedSlot] = useState(0);

  // HUD Controls & Modals
  const [mapExpanded, setMapExpanded] = useState(false);
  const [trackerCollapsed, setTrackerCollapsed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [nearTarget, setNearTarget] = useState<InteractableTarget | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState<number | null>(null);
  const [showCookingModal, setShowCookingModal] = useState(false);
  const [toast, setToast] = useState("");
  const [irrigationDone, setIrrigationDone] = useState(false);
  const [repairedLocal, setRepairedLocal] = useState(false);
  const [missionCooked, setMissionCooked] = useState(false);
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);
  const [touchSprint, setTouchSprint] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? "" : prev)), 3800);
  }, []);

  // Build unified inventory map (DB if logged in, local state if guest/static)
  const invMap: Record<string, number> = { ...guestInventory };
  if (user?.inventory) {
    for (const item of user.inventory) {
      invMap[item.itemId] = Math.max(invMap[item.itemId] ?? 0, item.quantity);
    }
  }

  // Compute current active mission objective & 3D waypoint
  const hasRice = (invMap["starlight_rice"] ?? 0) >= 1;
  const hasCurry = (invMap["moon_curry_leaves"] ?? 0) >= 1;
  const hasOnion = (invMap["crater_onion"] ?? 0) >= 1;
  const allCollected = hasRice && hasCurry && hasOnion;

  let activeWaypoint: [number, number, number] | null = [0, 0, -6.5];
  if (!hasRice) activeWaypoint = WORLD_INTERACTABLES.find((t) => t.itemId === "starlight_rice")!.position;
  else if (!hasCurry) activeWaypoint = WORLD_INTERACTABLES.find((t) => t.itemId === "moon_curry_leaves")!.position;
  else if (!hasOnion) activeWaypoint = WORLD_INTERACTABLES.find((t) => t.itemId === "crater_onion")!.position;
  else if (!missionCooked) activeWaypoint = [1.8, 0, -7.2];

  // Keyboard shortcuts: M (map), Q (inventory slot), Esc (pause)
  useEffect(() => {
    if (!gameStarted) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === "m") setMapExpanded((v) => !v);
      if (k === "q") setSelectedSlot((s) => (s + 1) % 5);
      if (e.key === "Escape") setPaused((p) => !p);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gameStarted]);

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
        } else if (msg.type === "error") {
          setWsError(msg.message);
          showToast(msg.message);
        }
      };

      ws.onerror = () => {
        setWsError("Could not reach multiplayer server (ws://localhost:4001). Start it with `npm run dev:server`.");
      };
    },
    [customization, displayName, roomCodeInput, showToast, user]
  );

  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  const handlePlayerMoveSync = useCallback(
    (position: Vector3Tuple, rotationY: number, animation: AnimationState) => {
      setPlayerPos(position);
      setPlayerRotY(rotationY);
      if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
        wsRef.current.send(JSON.stringify({ type: "player_update", position, rotationY, animation }));
      }
    },
    [activeRoomCode]
  );

  const handlePlayerDamage = useCallback(
    (amount: number) => {
      playSfx("error");
      setPlayerHp((hp) => {
        const next = Math.max(0, hp - amount);
        if (next === 0) {
          showToast("Suit shield depleted! Paati revived you with hot Rasam!");
          return 100;
        }
        return next;
      });
    },
    [showToast]
  );

  const handleEnemyDefeated = useCallback(
    (alien: AlienEnemyState) => {
      playSfx("success");
      showToast(`Stunned ${alien.name}! +30 XP`);
      if (alien.dropsItemId) {
        setGuestInventory((prev) => ({
          ...prev,
          [alien.dropsItemId!]: (prev[alien.dropsItemId!] ?? 0) + 1,
        }));
      }
    },
    [showToast]
  );

  const triggerStun = useCallback(() => {
    if (playerEnergy < 15) {
      showToast("Recharging Stun Blaster...");
      return;
    }
    playSfx("jump");
    setPlayerEnergy((e) => Math.max(0, e - 15));
    setStunSeq((s) => s + 1);
  }, [playerEnergy, showToast]);

  useEffect(() => {
    const id = setInterval(() => {
      setPlayerEnergy((e) => Math.min(100, e + 5));
    }, 600);
    return () => clearInterval(id);
  }, []);

  const handleInteract = useCallback(
    async (target: InteractableTarget) => {
      if (target.kind === "paati") {
        playSfx("click");
        if (allCollected && !missionCooked) {
          showToast("Paati: 'Dei, ellaa ingredients-um kondu vandhutiya? Ippo dosa super-a varanum!'");
        }
        setDialogueIdx((prev) => (prev === null ? 0 : (prev + 1) % THUNGLISH_DIALOGUE.length));
        return;
      }
      if (target.kind === "stove") {
        playSfx("click");
        setShowCookingModal(true);
        return;
      }
      if (target.kind === "irrigation") {
        playSfx("success");
        setIrrigationDone(true);
        showToast("Greenhouse Irrigation activated! Crops are ready to harvest!");
        return;
      }
      if (target.kind === "oxygen") {
        playSfx("success");
        setRepairedLocal(true);
        if (wsRef.current?.readyState === WebSocket.OPEN && activeRoomCode) {
          wsRef.current.send(JSON.stringify({ type: "world_interact", action: "repair_oxygen" }));
        } else {
          showToast("Oxygen & Supply Lock repaired! Bonus supplies unlocked!");
        }
        return;
      }
      if (target.kind === "ingredient" && target.itemId) {
        playSfx("collect");
        setGuestInventory((prev) => ({
          ...prev,
          [target.itemId!]: (prev[target.itemId!] ?? 0) + 1,
        }));
        const itemName = INGREDIENT_CATALOG[target.itemId]?.name ?? target.itemId;
        showToast(`Collected ${itemName}!`);

        if (user) {
          await fetch("/api/game/collect", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ itemId: target.itemId, amount: 1 }),
          }).catch(() => {});
          queryClient.invalidateQueries({ queryKey: ["auth-me"] });
        }
      }
    },
    [activeRoomCode, allCollected, missionCooked, queryClient, showToast, user]
  );

  async function handleCookRecipe(recipeId: string) {
    const recipe = RECIPES.find((r) => r.id === recipeId);
    if (!recipe) return;
    const check = canCookRecipe(recipe, invMap);
    if (!check.ok) {
      playSfx("error");
      showToast(`Missing: ${check.missing.join(", ")}`);
      return;
    }

    playSfx("cook");
    setTimeout(() => playSfx("success"), 300);

    if (user) {
      const res = await fetch("/api/game/cook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipeId }),
      }).catch(() => null);
      if (res?.ok && recipeId === "lunar_masala_dosa") {
        await fetch("/api/game/mission", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ missionId: "mission_01_first_dosa" }),
        }).catch(() => {});
      }
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    }

    setMissionCooked(true);
    showToast(`Cooked ${recipe.name}! Mission Complete! +${recipe.rewardXp} XP`);
    setShowCookingModal(false);
  }

  const inventoryBarItems = [
    { id: "starlight_rice", label: "Rice", icon: "🌾" },
    { id: "moon_curry_leaves", label: "Curry", icon: "🌿" },
    { id: "crater_onion", label: "Onion", icon: "🧅" },
    { id: "crater_tomato", label: "Tomato", icon: "🍅" },
    { id: "health_kit", label: "Heal", icon: "🩹" },
  ];

  if (!gameStarted) {
    return (
      <main className="min-h-screen bg-[#000015] text-white pt-20 pb-16 px-4 sm:px-8 flex items-center justify-center relative overflow-hidden">
        {/* Realistic Apollo Regolith & Full Moon Backdrop */}
        <img
          src={getAssetPath("/images/apollo-surface.jpg")}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <img
          src={getAssetPath("/images/full-moon.png")}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-[420px] h-[420px] object-contain opacity-35 mix-blend-screen"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle at 35% 30%, rgba(217,31,64,0.18) 0%, rgba(16,15,44,0.82) 50%, #000015 88%)",
          }}
        />

        <div className="relative z-10 max-w-5xl w-full bg-[#151026]/90 backdrop-blur-xl border border-white/15 rounded-3xl p-6 sm:p-10 space-y-7 shadow-[0_30px_90px_rgba(0,0,0,0.8)]">
          {/* Top Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#1DE29B] animate-pulse" />
                <p className="font-orbitron uppercase tracking-[0.26em] text-[11px] font-bold text-[#1DE29B]">
                  SECTOR 7 AIRLOCK • MISSION BRIEFING
                </p>
              </div>
              <h1 className="font-orbitron text-2xl sm:text-4xl font-black uppercase text-white mt-1.5 tracking-wide">
                MOON PAATI — SOLO ADVENTURE
              </h1>
            </div>
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-white/5 border border-white/15 text-xs font-orbitron font-bold uppercase tracking-wider text-white/80 hover:border-[#D91F40] hover:text-white transition-colors"
            >
              ← Back to Home
            </Link>
          </div>

          {!meLoading && !user && (
            <div className="px-4 py-3 rounded-2xl bg-[#D91F40]/12 border border-[#D91F40]/40 text-xs sm:text-sm text-white/90 flex flex-wrap items-center justify-between gap-3">
              <span>Playing as Guest. Sign in to save XP, Lunar Coins, and cooked dishes!</span>
              <Link href="/login" className="text-[#FCD052] font-orbitron text-xs font-bold uppercase hover:underline">
                Login / Register →
              </Link>
            </div>
          )}

          {wsError && (
            <div className="p-3 rounded-xl bg-[#D91F40]/15 border border-[#D91F40]/50 text-xs text-white">
              {wsError}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Featured Solo Adventure Card (8 cols) */}
            <div className="lg:col-span-8 bg-[#000015]/80 border-2 border-[#D91F40] rounded-2xl p-6 space-y-5 shadow-[0_0_40px_rgba(217,31,64,0.18)] flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-6 h-6 text-[#D91F40]" />
                    <h2 className="font-orbitron text-xl sm:text-2xl font-extrabold uppercase text-white">
                      Solo Adventure
                    </h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#1DE29B]/15 border border-[#1DE29B]/40 text-[10px] font-orbitron font-bold uppercase tracking-widest text-[#1DE29B]">
                    LIVE • 3D WORLD
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-roboto">
                  Explore all 4 lunar zones with your GTA-style radar minimap, activate greenhouse
                  irrigation, repair the research airlock, stun alien patrols, and cook Special Dosa
                  with Paati.
                </p>

                {/* Specialist Hero Selection */}
                <div>
                  <p className="font-orbitron text-[10px] font-bold uppercase tracking-[0.2em] text-white/55 mb-2.5">
                    SELECT YOUR ASTRONAUT SPECIALIST
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setHeroChoice("arjun")}
                      className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                        heroChoice === "arjun"
                          ? "border-[#38BDF8] bg-[#38BDF8]/12 shadow-[0_0_24px_rgba(56,189,248,0.22)]"
                          : "border-white/10 bg-white/[0.03] hover:border-white/30"
                      }`}
                    >
                      <img
                        src={getAssetPath("/images/astronaut-eva.jpg")}
                        alt="EVA Astronaut"
                        className="w-12 h-12 rounded-xl object-cover border border-white/20 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-orbitron text-sm font-extrabold uppercase text-white">
                            👨‍🚀 Arjun
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#38BDF8]/20 text-[9px] font-orbitron font-bold text-[#38BDF8]">
                            STRIKER
                          </span>
                        </div>
                        <p className="text-[11px] text-white/70 font-roboto">
                          MMU EVA Suit • Stun blaster &amp; crater recon specialist.
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHeroChoice("ananya")}
                      className={`text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                        heroChoice === "ananya"
                          ? "border-[#D91F40] bg-[#D91F40]/14 shadow-[0_0_24px_rgba(217,31,64,0.25)]"
                          : "border-white/10 bg-white/[0.03] hover:border-white/30"
                      }`}
                    >
                      <img
                        src={getAssetPath("/images/paati-ref.jpg")}
                        alt="Paati Kitchen"
                        className="w-12 h-12 rounded-xl object-cover bg-white border border-white/20 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-orbitron text-sm font-extrabold uppercase text-white">
                            👩‍🚀 Ananya
                          </span>
                          <span className="px-2 py-0.5 rounded bg-[#D91F40]/25 text-[9px] font-orbitron font-bold text-[#FCD052]">
                            SCOUT
                          </span>
                        </div>
                        <p className="text-[11px] text-white/70 font-roboto">
                          Crimson-Gold EVA Suit • Hydroponics &amp; fast-foraging scout.
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* 4 Lunar Zones Briefing Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  {[
                    { name: "Paati's Kitchen", color: "#FCD052", task: "Cook Feast" },
                    { name: "Greenhouse", color: "#1DE29B", task: "Irrigate & Harvest" },
                    { name: "Research Station", color: "#38BDF8", task: "Repair Airlock" },
                    { name: "Crater Zone", color: "#D91F40", task: "Stun Aliens" },
                  ].map((z) => (
                    <div
                      key={z.name}
                      className="rounded-xl bg-white/[0.04] border border-white/10 px-3 py-2"
                    >
                      <p
                        className="font-orbitron text-[10px] font-bold uppercase truncate"
                        style={{ color: z.color }}
                      >
                        {z.name}
                      </p>
                      <p className="text-[10px] text-white/60 mt-0.5">{z.task}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <ButtonDnd
                  variant="crimson"
                  label="Start Solo Adventure"
                  className="w-full text-center"
                  onClick={() => {
                    setMode("solo");
                    setGameStarted(true);
                  }}
                />
              </div>
            </div>

            {/* Duo Co-op Coming Soon Card (4 cols) */}
            <div className="lg:col-span-4 relative bg-[#000015]/60 border border-white/10 rounded-2xl p-6 space-y-4 flex flex-col justify-between opacity-85">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Users className="w-7 h-7 text-[#8840E6]" />
                  <span className="px-2.5 py-0.5 rounded-full bg-[#8840E6]/20 border border-[#8840E6]/45 text-[10px] font-orbitron font-bold uppercase tracking-widest text-[#FCD052]">
                    Coming Soon
                  </span>
                </div>
                <h2 className="font-orbitron text-xl font-bold uppercase text-white">
                  Duo Co-op Room
                </h2>
                <p className="text-xs text-white/65 leading-relaxed font-roboto">
                  Two-player synchronized WebSocket co-op rooms (`MP-XXXXXX`) will unlock in the
                  next multiplayer milestone. Focus on Solo Adventure for now!
                </p>
                <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 text-[11px] text-white/55 space-y-1">
                  <p>• Shared Kitchen &amp; Greenhouse Sync</p>
                  <p>• Dual Stun Blaster Combos</p>
                  <p>• Team Chef Leaderboard</p>
                </div>
              </div>
              <button
                type="button"
                disabled
                className="w-full py-3 rounded-xl bg-white/5 text-white/40 border border-white/10 font-orbitron uppercase font-bold tracking-widest text-xs cursor-not-allowed"
              >
                Duo Co-op — Coming Soon
              </button>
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
        displayName={effectiveDisplayName}
        remotePlayers={remotePlayers}
        worldState={worldState}
        aliens={aliens}
        activeWaypoint={activeWaypoint}
        touchMove={touchMove}
        touchJump={touchJump}
        touchSprint={touchSprint}
        stunTriggerSeq={stunSeq}
        onAliensUpdate={setAliens}
        onPlayerDamage={handlePlayerDamage}
        onNearTargetChange={setNearTarget}
        onInteract={handleInteract}
        onPlayerMoveSync={handlePlayerMoveSync}
        onEnemyDefeated={handleEnemyDefeated}
      />

      {/* TOP-LEFT: GTA-STYLE MINIMAP + PLAYER PORTRAIT / HP / ENERGY */}
      <div className="pointer-events-none fixed top-3 left-3 flex items-start gap-3 z-30">
        <Minimap
          playerPos={playerPos}
          playerRotY={playerRotY}
          aliens={aliens}
          activeWaypoint={activeWaypoint}
          inventoryMap={invMap}
          expanded={mapExpanded}
          onToggleExpand={() => setMapExpanded((v) => !v)}
        />

        <div className="pointer-events-auto hidden sm:flex items-center gap-3 bg-[#070B14]/85 border border-[#BDD6E6]/30 px-3.5 py-2 rounded-lg backdrop-blur-md">
          <div className="w-10 h-10 rounded-full border-2 border-[#38BDF8] bg-[#111726] flex items-center justify-center font-display font-bold text-[#DE8435]">
            {effectiveDisplayName[0]}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-display text-xs font-bold text-[#F4EFE6]">{effectiveDisplayName}</span>
              <span className="text-[11px] font-condensed text-[#DE8435]">Lv.{user?.level ?? 1}</span>
            </div>
            <div className="w-32 h-2 bg-black/70 rounded-full overflow-hidden border border-white/15">
              <div className="h-full bg-[#22C55E] transition-all" style={{ width: `${playerHp}%` }} />
            </div>
            <div className="w-28 h-1.5 bg-black/70 rounded-full overflow-hidden border border-white/15">
              <div className="h-full bg-[#38BDF8] transition-all" style={{ width: `${playerEnergy}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* TOP-RIGHT: COINS, EXIT & COLLAPSIBLE MISSION TRACKER */}
      <div className="pointer-events-none fixed top-3 right-3 flex flex-col items-end gap-2 z-30">
        <div className="pointer-events-auto flex items-center gap-2 bg-[#000015]/90 border border-white/15 px-2.5 py-1.5 rounded-full backdrop-blur-md shadow-xl">
          <div className="px-2.5 py-1 rounded-full text-xs font-orbitron font-bold text-[#FCD052]">
            🪙 {user?.lunarCoins ?? 1250}
          </div>
          <div className="px-2.5 py-1 rounded-full text-xs font-orbitron font-bold text-[#38BDF8]">
            💎 50
          </div>
          {mode === "duo" && activeRoomCode && (
            <div
              data-testid="duo-room-badge"
              className="bg-[#070B14]/85 border border-[#4ADE80]/50 px-3 py-1 rounded-full text-xs font-mono text-[#4ADE80]"
            >
              {activeRoomCode} ({remotePlayers.length + 1})
            </div>
          )}
          <button
            type="button"
            onClick={triggerStun}
            className="hidden sm:flex items-center gap-1 px-3 py-1 bg-[#D91F40] hover:bg-[#A31730] rounded-full text-xs font-orbitron font-bold uppercase text-white transition-colors"
          >
            <Zap className="w-3.5 h-3.5" /> Stun
          </button>
          <Link
            href="/profile"
            className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full text-xs font-orbitron font-bold uppercase text-white flex items-center gap-1 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Exit
          </Link>
        </div>

        {/* Mission Tracker */}
        <div className="pointer-events-auto bg-[#070B14]/88 border border-[#38BDF8]/40 rounded-lg p-3 w-64 backdrop-blur-md shadow-xl">
          <button
            type="button"
            onClick={() => setTrackerCollapsed((c) => !c)}
            className="w-full flex items-center justify-between text-left"
          >
            <span className="font-condensed uppercase tracking-wider text-xs font-bold text-[#FBBF24]">
              🌙 {MISSIONS[0].title}
            </span>
            {trackerCollapsed ? (
              <ChevronDown className="w-4 h-4 text-[#BDD6E6]" />
            ) : (
              <ChevronUp className="w-4 h-4 text-[#BDD6E6]" />
            )}
          </button>

          {!trackerCollapsed && (
            <ul className="mt-2 space-y-1 text-xs">
              <li className={hasRice ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Rice: {hasRice ? "1/1" : "0/1"}
              </li>
              <li className={hasCurry ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Curry: {hasCurry ? "1/1" : "0/1"}
              </li>
              <li className={hasOnion ? "text-[#4ADE80] line-through" : "text-[#F4EFE6]"}>
                • Collect Crater Onion: {hasOnion ? "1/1" : "0/1"}
              </li>
              <li className={allCollected ? "text-[#FBBF24] font-bold" : "text-[#BDD6E6]/60"}>
                ▸ {missionCooked ? "✓ Cooked Dosa!" : allCollected ? "Return to Paati & Cook Dosa!" : "Return to Paati"}
              </li>
              {irrigationDone && <li className="text-[#4ADE80] text-[10px]">✓ Greenhouse Irrigation Active</li>}
              {repairedLocal && <li className="text-[#4ADE80] text-[10px]">✓ Oxygen &amp; Supply Repaired</li>}
            </ul>
          )}
        </div>
      </div>

      {/* TOAST NOTIFICATION */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-30 bg-[#111726]/95 border border-[#DE8435] px-5 py-2 text-sm text-[#F4EFE6] shadow-2xl rounded-lg">
          {toast}
        </div>
      )}

      {/* PROXIMITY INTERACTION PROMPT */}
      {nearTarget && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-20">
          <button
            type="button"
            onClick={() => handleInteract(nearTarget)}
            className="px-5 py-2.5 bg-[#111726]/95 border-2 border-[#DE8435] rounded-full text-sm font-condensed uppercase tracking-widest text-[#F4EFE6] shadow-[0_0_24px_rgba(222,132,53,0.45)] hover:bg-[#DE8435] hover:text-[#070B14] transition-colors"
          >
            PRESS E • {nearTarget.label}
          </button>
        </div>
      )}

      {/* BOTTOM-CENTER: INVENTORY HUD BAR */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-[#070B14]/88 border border-[#BDD6E6]/30 px-3 py-2 rounded-xl backdrop-blur-md">
        {inventoryBarItems.map((slot, idx) => {
          const qty = invMap[slot.id] ?? 0;
          const isSelected = selectedSlot === idx;
          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => {
                setSelectedSlot(idx);
                if (slot.id === "health_kit" && qty > 0 && playerHp < 100) {
                  setGuestInventory((prev) => ({ ...prev, health_kit: Math.max(0, (prev.health_kit ?? 1) - 1) }));
                  setPlayerHp((h) => Math.min(100, h + 45));
                  playSfx("success");
                  showToast("Used Space Health Kit! +45 HP");
                }
              }}
              className={`relative w-12 h-12 rounded-lg border flex flex-col items-center justify-center transition-all ${
                isSelected ? "border-[#DE8435] bg-[#DE8435]/15 scale-105" : "border-[#BDD6E6]/20 bg-[#111726]"
              }`}
            >
              <span className="text-lg">{slot.icon}</span>
              <span className="text-[9px] font-condensed uppercase text-[#BDD6E6]">{slot.label}</span>
              <span className="absolute -top-1.5 -right-1.5 px-1.5 rounded-full bg-[#070B14] border border-[#BDD6E6]/40 text-[10px] font-mono text-[#F4EFE6]">
                {qty}
              </span>
            </button>
          );
        })}
      </div>

      {/* PAATI THUNGLISH DIALOGUE MODAL */}
      {dialogueIdx !== null && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[92%] max-w-xl bg-[#111726]/95 border border-[#DE8435] p-5 z-30 shadow-2xl rounded-lg">
          <div className="flex justify-between items-center mb-2">
            <span className="font-display font-bold text-[#DE8435]">PAATI</span>
            <button type="button" onClick={() => setDialogueIdx(null)} className="text-xs text-[#BDD6E6] hover:text-white">
              Close [X]
            </button>
          </div>
          <p className="text-base text-[#F4EFE6] font-medium">{THUNGLISH_DIALOGUE[dialogueIdx].thunglish}</p>
          <p className="text-xs text-[#BDD6E6]/75 mt-1 italic">({THUNGLISH_DIALOGUE[dialogueIdx].english})</p>
          <div className="mt-3 flex justify-end">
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
          <div className="bg-[#111726] border border-[#DE8435] max-w-lg w-full p-6 space-y-4 rounded-lg">
            <div className="flex justify-between items-center">
              <h2 className="font-display text-2xl font-bold text-[#F4EFE6] flex items-center gap-2">
                <Flame className="w-5 h-5 text-[#DE8435]" /> Paati&apos;s Lunar Stove
              </h2>
              <button type="button" onClick={() => setShowCookingModal(false)} className="text-xs text-[#BDD6E6]">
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

      {/* PAUSE MODAL */}
      {paused && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-[#111726] border border-[#DE8435] max-w-sm w-full p-6 text-center space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#F4EFE6]">Game Paused</h2>
            <p className="text-xs text-[#BDD6E6]">WASD: Move | Space: Jump | E: Interact | M: Map | Q: Inventory</p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="py-2 bg-[#DE8435] text-[#070B14] font-condensed uppercase font-bold text-sm"
              >
                Resume
              </button>
              <Link href="/profile" className="py-2 border border-[#BDD6E6]/30 text-xs font-condensed uppercase text-[#F4EFE6]">
                Exit to Profile
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* DUO CHAT BOX */}
      {mode === "duo" && (
        <div className="fixed bottom-20 left-3 w-64 bg-[#070B14]/85 border border-[#BDD6E6]/25 p-2.5 z-20 hidden md:block rounded-lg">
          <div className="flex items-center gap-1.5 text-[10px] font-condensed uppercase text-[#DE8435] mb-1">
            <MessageSquare className="w-3 h-3" /> Crew Comms
          </div>
          <div className="h-20 overflow-y-auto space-y-1 text-xs mb-1.5">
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
            className="flex gap-1"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Say..."
              className="flex-1 bg-[#111726] border border-[#BDD6E6]/20 px-2 py-1 text-xs text-[#F4EFE6]"
            />
            <button type="submit" className="px-2 py-1 bg-[#DE8435] text-[#070B14] text-xs font-bold">
              Send
            </button>
          </form>
        </div>
      )}

      {/* MOBILE TOUCH JOYSTICK & COMBAT/JUMP/SPRINT BUTTONS */}
      <div className="fixed bottom-16 left-4 z-20 sm:hidden grid grid-cols-3 gap-1 w-28 h-28">
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 0, z: -1 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/35 rounded text-white text-xs"
        >
          ▲
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: -1, z: 0 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/35 rounded text-white text-xs"
        >
          ◀
        </button>
        <div className="bg-[#38BDF8]/20 rounded-full border border-[#38BDF8]/40" />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 1, z: 0 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/35 rounded text-white text-xs"
        >
          ▶
        </button>
        <div />
        <button
          type="button"
          onTouchStart={() => setTouchMove({ x: 0, z: 1 })}
          onTouchEnd={() => setTouchMove({ x: 0, z: 0 })}
          className="bg-[#111726]/80 border border-[#BDD6E6]/35 rounded text-white text-xs"
        >
          ▼
        </button>
        <div />
      </div>

      <div className="fixed bottom-16 right-4 z-20 sm:hidden flex items-center gap-2">
        <button
          type="button"
          onClick={triggerStun}
          className="w-12 h-12 rounded-full bg-[#38BDF8]/25 border border-[#38BDF8] text-[#38BDF8] flex items-center justify-center"
        >
          <Zap className="w-5 h-5" />
        </button>
        <button
          type="button"
          onTouchStart={() => setTouchSprint(true)}
          onTouchEnd={() => setTouchSprint(false)}
          className="px-3 py-3 rounded-full bg-[#111726]/85 border border-[#DE8435]/60 text-[10px] font-condensed uppercase text-[#DE8435]"
        >
          Sprint
        </button>
        <button
          type="button"
          onTouchStart={() => setTouchJump(true)}
          onTouchEnd={() => setTouchJump(false)}
          className="px-3.5 py-3 rounded-full bg-[#111726]/85 border border-[#BDD6E6]/50 text-[10px] font-condensed uppercase text-white"
        >
          Jump
        </button>
        <button
          type="button"
          onClick={() => {
            if (playerHp < 100 && (invMap["health_kit"] ?? 0) > 0) {
              setPlayerHp((h) => Math.min(100, h + 45));
            }
          }}
          className="w-10 h-10 rounded-full bg-[#22C55E]/20 border border-[#22C55E] text-[#22C55E] flex items-center justify-center"
        >
          <Heart className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
