"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { AlienEnemyState, Vector3Tuple } from "@moon-paati/shared-types";
import { getZoneAtPosition } from "@moon-paati/game-core";
import { WORLD_COINS, WORLD_INTERACTABLES } from "./LunarSettlementScene";
import { LUNAR_SHOPS } from "./LunarShops3D";
import { O2_CITY_POS } from "./O2City3D";
import { MARS_OUTPOST_POS } from "./MarsDioramaOutpost";
import { VIP_CITY_POS } from "./VipMoonCity3D";
import { MOON_FOREST_POS } from "./MoonForest3D";
import {
  GOLF_CLUB_POS,
  HOVER_ARENA_POS,
  OBSERVATORY_POS,
} from "./MoonGolfAndArena3D";
import {
  CYBER_CITY_POS,
  DOCKSIDE_CITY_POS,
  JAPANESE_TEMPLE_POS,
  PERSIAN_CITY_POS,
} from "./ExpandedCities3D";
import {
  AMUSEMENT_PARK_POS,
  HOME_PLOT_POS,
  PET_WORLD_POS,
  generateExpeditionSites,
} from "@moon-paati/game-core";
import {
  MUSIC_STUDIO_POS,
  SPORTS_COMPLEX_POS,
  WATER_PARK_POS,
} from "./Phase9World3D";
import { Maximize2, Minimize2, Plus, Minus, LocateFixed, X } from "lucide-react";

interface MinimapProps {
  playerPos: Vector3Tuple;
  playerRotY: number;
  aliens: AlienEnemyState[];
  activeWaypoint: [number, number, number] | null;
  inventoryMap: Record<string, number>;
  collectedNodeIds?: string[];
  collectedCoinIds?: string[];
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectWaypoint?: (pos: [number, number, number] | null, label?: string) => void;
}

const ITEM_EMOJI: Record<string, string> = {
  starlight_rice: "🌾",
  moon_curry_leaves: "🌿",
  crater_tomato: "🍅",
  crater_onion: "🧅",
  green_chili: "🌶️",
  cooking_oil: "🫙",
  roasted_moon_beans: "🫘",
  cosmic_pepper: "🫑",
  health_kit: "🩹",
};

const LANDMARKS = [
  { pos: [0, 0, -7] as [number, number, number], code: "K", name: "PAATI'S KITCHEN", color: "#22C55E", size: "lg" },
  { pos: [18, 0, -4] as [number, number, number], code: "G", name: "LUNAR GREENHOUSE", color: "#4ADE80", size: "lg" },
  { pos: [-18, 0, -4] as [number, number, number], code: "S", name: "SCI-FI LAB", color: "#38BDF8", size: "lg" },
  { pos: [18, 0, 18] as [number, number, number], code: "A", name: "ALIEN TERRITORY", color: "#A855F7", size: "md" },
  { pos: O2_CITY_POS, code: "O2", name: "O2 MEGA CITY", color: "#7DD3FC", size: "lg" },
  { pos: MARS_OUTPOST_POS, code: "MARS", name: "MARS DIORAMA", color: "#FDBA74", size: "lg" },
  { pos: [320, 0, -245] as [number, number, number], code: "LOFT", name: "COMMAND LOFT (NE)", color: "#5EEAD4", size: "md" },
  { pos: [-295, 0, 285] as [number, number, number], code: "VEL", name: "MIDNIGHT SANCTUARY", color: "#E9D5FF", size: "md" },
  { pos: [0, 0, 285] as [number, number, number], code: "SWP", name: "SWAMP CABIN (S)", color: "#86EFAC", size: "md" },
  { pos: [-185, 0, 195] as [number, number, number], code: "CAB", name: "WOODEN CABIN", color: "#FCD34D", size: "md" },
  { pos: [-245, 0, -55] as [number, number, number], code: "RUN", name: "STREET RUINS (W)", color: "#CBD5E1", size: "md" },
  { pos: [185, 0, 195] as [number, number, number], code: "CAT", name: "BASTET TEMPLE", color: "#FDE047", size: "md" },
  { pos: [340, 0, 0] as [number, number, number], code: "ALN", name: "ALIEN WORLD (E)", color: "#F9A8D4", size: "lg" },
  { pos: [-340, 0, 0] as [number, number, number], code: "CEM", name: "STONE MONUMENT (W)", color: "#E2E8F0", size: "lg" },
  { pos: MOON_FOREST_POS, code: "FOR", name: "MOON FOREST & ANIMALS", color: "#6EE7B7", size: "lg" },
  { pos: [62, 0, -50] as [number, number, number], code: "WOK", name: "NIGHT FOOD STALL", color: "#FDBA74", size: "md" },
  { pos: VIP_CITY_POS, code: "VIP", name: "VIP MOON CITY", color: "#FFE71C", size: "lg" },
  { pos: GOLF_CLUB_POS, code: "GOLF", name: "LUNAR GOLF CLUB", color: "#4ADE80", size: "lg" },
  { pos: HOVER_ARENA_POS, code: "ARENA", name: "HOVER RACE ARENA", color: "#38BDF8", size: "lg" },
  { pos: OBSERVATORY_POS, code: "OBS", name: "CRYSTAL OBSERVATORY", color: "#E9D5FF", size: "lg" },
  { pos: PERSIAN_CITY_POS, code: "PERS", name: "PERSIAN OASIS CITY", color: "#FCD34D", size: "lg" },
  { pos: DOCKSIDE_CITY_POS, code: "DOCK", name: "DOCKSIDE HARBOR", color: "#7DD3FC", size: "lg" },
  { pos: CYBER_CITY_POS, code: "CYBR", name: "CYBER CITY 2099", color: "#F5D0FE", size: "lg" },
  { pos: JAPANESE_TEMPLE_POS, code: "TPL", name: "JAPANESE TEMPLE", color: "#FECACA", size: "lg" },
  { pos: AMUSEMENT_PARK_POS, code: "PARK", name: "AMUSEMENT PARK", color: "#F5D0FE", size: "lg" },
  { pos: PET_WORLD_POS, code: "PETS", name: "MOON PET WORLD", color: "#FBCFE8", size: "lg" },
  { pos: HOME_PLOT_POS, code: "HOME", name: "MY MOON HOME", color: "#BAE6FD", size: "lg" },
  { pos: SPORTS_COMPLEX_POS, code: "SPRT", name: "SPORTS COMPLEX", color: "#FED7AA", size: "lg" },
  { pos: WATER_PARK_POS, code: "WATR", name: "LUNAR WATER PARK", color: "#A5F3FC", size: "lg" },
  { pos: MUSIC_STUDIO_POS, code: "DJ", name: "MUSIC & ART STUDIO", color: "#F3E8FF", size: "lg" },
  ...generateExpeditionSites(2026).map((s) => ({
    pos: s.pos,
    code: "CAVE",
    name: s.name.toUpperCase(),
    color: "#FDE68A",
    size: "md" as const,
  })),
];

type MapFilter = "all" | "veg" | "space" | "places";

function MinimapInner({
  playerPos,
  playerRotY,
  aliens,
  activeWaypoint,
  inventoryMap,
  collectedNodeIds = [],
  collectedCoinIds = [],
  expanded,
  onToggleExpand,
  onSelectWaypoint,
}: MinimapProps) {
  const [zoom, setZoom] = useState(1);
  const [fullZoom, setFullZoom] = useState(1.25);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [filter, setFilter] = useState<MapFilter>("all");
  const [isMobile, setIsMobile] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [mounted, setMounted] = useState(false);
  const dragRef = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const pinchRef = useRef<{ dist: number; z: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const check = () => {
      setIsMobile(window.innerWidth < 1024 || window.innerHeight < 540);
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // Reset pan smoothly to player when opening full-screen map
  useEffect(() => {
    if (expanded) {
      setPan({ x: playerPos.x, y: playerPos.z });
      setFullZoom(isMobile ? 0.95 : 1.35);
    }
  }, [expanded]); // eslint-disable-line react-hooks/exhaustive-deps

  const zone = getZoneAtPosition(playerPos.x, playerPos.z);
  const now = Date.now();
  const ingredientNodes = WORLD_INTERACTABLES.filter(
    (t) => t.kind === "ingredient" && t.itemId && !collectedNodeIds.includes(t.id)
  );
  const visibleCoins = WORLD_COINS.filter((c) => !collectedCoinIds.includes(c.id));

  const wpDist = activeWaypoint
    ? Math.round(Math.hypot(activeWaypoint[0] - playerPos.x, activeWaypoint[2] - playerPos.z))
    : null;
  const wpDir = activeWaypoint
    ? (() => {
        const dx = activeWaypoint[0] - playerPos.x;
        const dz = activeWaypoint[2] - playerPos.z;
        const ns = dz < -8 ? "N" : dz > 8 ? "S" : "";
        const ew = dx > 8 ? "E" : dx < -8 ? "W" : "";
        return ns + ew || "HERE";
      })()
    : null;

  // ==========================================================
  // FULL-SCREEN INTERACTIVE PAN / ZOOM MAP (Desktop & Mobile)
  // ==========================================================
  if (expanded) {
    const mapW = viewport.w;
    const mapH = viewport.h;
    const pxPerMeter = (Math.min(mapW, mapH) / 760) * fullZoom;

    const toScreen = (wx: number, wz: number) => ({
      x: mapW / 2 + (wx - pan.x) * pxPerMeter,
      y: mapH / 2 + (wz - pan.y) * pxPerMeter,
    });

    const clampPan = (x: number, y: number) => ({
      x: Math.max(-560, Math.min(560, x)),
      y: Math.max(-560, Math.min(560, y)),
    });

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button")) return;
      dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const dx = (e.clientX - dragRef.current.x) / pxPerMeter;
      const dy = (e.clientY - dragRef.current.y) / pxPerMeter;
      setPan(clampPan(dragRef.current.px - dx, dragRef.current.py - dy));
    };
    const handlePointerUp = () => {
      dragRef.current = null;
    };
    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      e.stopPropagation();
      setFullZoom((z) => {
        const next = z * (e.deltaY > 0 ? 0.85 : 1.18);
        return Math.max(0.45, Math.min(6.0, +next.toFixed(2)));
      });
    };
    const handleTouchStart = (e: React.TouchEvent) => {
      if (e.touches.length === 2) {
        dragRef.current = null;
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchRef.current = { dist: d, z: fullZoom };
      }
    };
    const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = d / Math.max(10, pinchRef.current.dist);
        setFullZoom(Math.max(0.45, Math.min(5.5, +(pinchRef.current.z * ratio).toFixed(2))));
      }
    };
    const handleTouchEnd = () => {
      pinchRef.current = null;
    };

    const playerPt = toScreen(playerPos.x, playerPos.z);
    const wpPt = activeWaypoint ? toScreen(activeWaypoint[0], activeWaypoint[2]) : null;
    const showPlaces = filter === "all" || filter === "places";
    const showVeg = filter === "all" || filter === "veg";
    const showSpace = filter === "all" || filter === "space";

    const fullMapOverlay = (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Full-screen Moon and Space Map"
        className="fixed inset-0 z-[9999] bg-[#040711] select-none touch-none overflow-hidden cursor-grab active:cursor-grabbing pointer-events-auto"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Subtle Tactical Grid SVG Background */}
        <svg width={mapW} height={mapH} className="block absolute inset-0 pointer-events-none">
          {[-500, -400, -300, -200, -100, 0, 100, 200, 300, 400, 500].map((v) => {
            const hx = toScreen(v, 0).x;
            const hy = toScreen(0, v).y;
            return (
              <g key={v}>
                <line x1={hx} y1={0} x2={hx} y2={mapH} stroke={v === 0 ? "rgba(56,189,248,0.28)" : "rgba(148,163,184,0.12)"} strokeWidth={v === 0 ? 1.5 : 1} />
                <line x1={0} y1={hy} x2={mapW} y2={hy} stroke={v === 0 ? "rgba(56,189,248,0.28)" : "rgba(148,163,184,0.12)"} strokeWidth={v === 0 ? 1.5 : 1} />
              </g>
            );
          })}
          {/* Moon Boundary Ring (1200m × 1200m Universe!) */}
          <circle
            cx={toScreen(0, 0).x}
            cy={toScreen(0, 0).y}
            r={585 * pxPerMeter}
            fill="rgba(30,41,59,0.2)"
            stroke="rgba(125,211,252,0.35)"
            strokeWidth="2"
            strokeDasharray="10 8"
          />
          {/* Colossal City & Landmark Footprint Rings */}
          <circle
            cx={toScreen(O2_CITY_POS[0], O2_CITY_POS[2]).x}
            cy={toScreen(O2_CITY_POS[0], O2_CITY_POS[2]).y}
            r={60 * pxPerMeter}
            fill="rgba(56,189,248,0.14)"
            stroke="rgba(125,211,252,0.8)"
            strokeWidth="2.5"
          />
          <circle
            cx={toScreen(VIP_CITY_POS[0], VIP_CITY_POS[2]).x}
            cy={toScreen(VIP_CITY_POS[0], VIP_CITY_POS[2]).y}
            r={62 * pxPerMeter}
            fill="rgba(255,231,28,0.12)"
            stroke="rgba(255,231,28,0.75)"
            strokeWidth="2"
          />
          <circle
            cx={toScreen(MOON_FOREST_POS[0], MOON_FOREST_POS[2]).x}
            cy={toScreen(MOON_FOREST_POS[0], MOON_FOREST_POS[2]).y}
            r={38 * pxPerMeter}
            fill="rgba(16,185,129,0.16)"
            stroke="rgba(110,231,183,0.7)"
            strokeWidth="2"
          />
          <circle
            cx={toScreen(GOLF_CLUB_POS[0], GOLF_CLUB_POS[2]).x}
            cy={toScreen(GOLF_CLUB_POS[0], GOLF_CLUB_POS[2]).y}
            r={38 * pxPerMeter}
            fill="rgba(34,197,94,0.16)"
            stroke="rgba(74,222,128,0.75)"
            strokeWidth="2"
          />
          <circle
            cx={toScreen(HOVER_ARENA_POS[0], HOVER_ARENA_POS[2]).x}
            cy={toScreen(HOVER_ARENA_POS[0], HOVER_ARENA_POS[2]).y}
            r={42 * pxPerMeter}
            fill="rgba(56,189,248,0.12)"
            stroke="rgba(56,189,248,0.75)"
            strokeWidth="2"
          />
          {/* Route Guidance Line */}
          {wpPt && (
            <line
              x1={playerPt.x}
              y1={playerPt.y}
              x2={wpPt.x}
              y2={wpPt.y}
              stroke="#FFE71C"
              strokeWidth="3"
              strokeDasharray="8 6"
            />
          )}
          {/* Active Waypoint Pulse Ring */}
          {wpPt && (
            <circle cx={wpPt.x} cy={wpPt.y} r="18" fill="none" stroke="#FFE71C" strokeWidth="2.5" />
          )}
          {/* Uncollected Gold Coins */}
          {visibleCoins.map((coin) => {
            const pt = toScreen(coin.position[0], coin.position[2]);
            return (
              <circle
                key={coin.id}
                cx={pt.x}
                cy={pt.y}
                r="4.5"
                fill="#FFD400"
                stroke="#070B14"
                strokeWidth="1.2"
              />
            );
          })}

          {/* Discovered Alien Enemy Red Blips */}
          {aliens.map((a) => {
            if (!a.discovered || a.defeatedUntil > now) return null;
            const pt = toScreen(a.position.x, a.position.z);
            return (
              <circle key={a.id} cx={pt.x} cy={pt.y} r="6" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
            );
          })}
          {/* Player Chevron */}
          <g transform={`translate(${playerPt.x}, ${playerPt.y}) rotate(${(-playerRotY * 180) / Math.PI + 180})`}>
            <polygon points="0,-13 9,10 0,5 -9,10" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        </svg>

        {/* Big Bright Interactive Landmark Labels (staggered when zoomed out so center names never collide!) */}
        {showPlaces &&
          LANDMARKS.map((lm) => {
            const raw = toScreen(lm.pos[0], lm.pos[2]);
            let ox = 0;
            let oy = 0;
            if (fullZoom < 1.9) {
              if (lm.code === "K") oy = -30;
              else if (lm.code === "S") { ox = -68; oy = 0; }
              else if (lm.code === "G") { ox = 72; oy = 0; }
              else if (lm.code === "A") oy = 32;
            }
            const pt = { x: raw.x + ox, y: raw.y + oy };
            if (pt.x < -140 || pt.x > mapW + 140 || pt.y < -60 || pt.y > mapH + 60) return null;
            return (
              <button
                key={lm.code}
                type="button"
                onClick={() => {
                  onSelectWaypoint?.(lm.pos, lm.name);
                  onToggleExpand();
                }}
                style={{ left: pt.x, top: pt.y, borderColor: lm.color }}
                className="absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-[#070B14]/92 border-2 shadow-[0_4px_18px_rgba(0,0,0,0.85)] hover:scale-110 transition-transform cursor-pointer"
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: lm.color }}
                />
                <span
                  className={`font-display font-extrabold uppercase whitespace-nowrap tracking-wide ${
                    lm.size === "lg" ? "text-[11px] sm:text-sm" : "text-[9px] sm:text-xs"
                  }`}
                  style={{ color: lm.color }}
                >
                  {lm.name}
                </span>
              </button>
            );
          })}

        {/* 6 Distant Shops with Big Bright Names */}
        {showPlaces &&
          LUNAR_SHOPS.map((shop) => {
            const pt = toScreen(shop.position[0], shop.position[2]);
            if (pt.x < -120 || pt.x > mapW + 120 || pt.y < -60 || pt.y > mapH + 60) return null;
            return (
              <button
                key={shop.id}
                type="button"
                onClick={() => {
                  onSelectWaypoint?.(shop.position, shop.name);
                  onToggleExpand();
                }}
                style={{ left: pt.x, top: pt.y, backgroundColor: shop.accent }}
                className="absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded-md border-2 border-black text-black font-display font-extrabold uppercase text-[10px] sm:text-xs shadow-xl hover:scale-110 transition-transform whitespace-nowrap cursor-pointer"
              >
                🏪 {shop.name}
              </button>
            );
          })}

        {/* Moon Surface Veg/Fruit/Ingredients + Floating Zero-G Space Produce Pins */}
        {ingredientNodes.map((node) => {
          const isSpace = node.position[1] > 1.5;
          if (isSpace && !showSpace) return null;
          if (!isSpace && !showVeg) return null;
          const pt = toScreen(node.position[0], node.position[2]);
          if (pt.x < -40 || pt.x > mapW + 40 || pt.y < -40 || pt.y > mapH + 40) return null;
          const emoji = ITEM_EMOJI[node.itemId!] ?? "✨";
          return (
            <button
              key={node.id}
              type="button"
              title={node.label}
              onClick={() => {
                onSelectWaypoint?.(node.position, node.label);
                onToggleExpand();
              }}
              style={{ left: pt.x, top: pt.y }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center border-2 shadow-lg hover:scale-125 transition-transform cursor-pointer ${
                isSpace
                  ? "w-7 h-7 sm:w-8 sm:h-8 bg-[#0C4A6E]/95 border-[#38BDF8]"
                  : "w-6 h-6 sm:w-7 sm:h-7 bg-[#FEF08A]/95 border-[#070B14]"
              }`}
            >
              <span className="text-xs sm:text-sm leading-none">{emoji}</span>
            </button>
          );
        })}

        {/* Top Bar: Title, Filter Pills & Close */}
        <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
          <div className="pointer-events-auto flex flex-wrap items-center gap-2 bg-[#070B14]/92 border-2 border-[#38BDF8]/50 rounded-xl px-3 py-2 shadow-xl">
            <span className="font-display font-extrabold uppercase text-xs sm:text-sm text-[#FFE71C]">
              MOON &amp; SPACE MAP
            </span>
            <span className="hidden sm:inline text-[10px] font-condensed uppercase text-white/70">
              Drag to pan • Scroll / Pinch to zoom • Tap any pin to navigate
            </span>
          </div>

          <div className="pointer-events-auto flex items-center gap-1.5 bg-[#070B14]/92 border border-white/25 rounded-xl p-1">
            {[
              { id: "all" as const, label: "ALL" },
              { id: "places" as const, label: "PLACES" },
              { id: "veg" as const, label: "VEG & FRUIT" },
              { id: "space" as const, label: "SPACE" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] uppercase transition-colors ${
                  filter === f.id
                    ? "bg-[#FFE71C] text-black"
                    : "text-white/80 hover:bg-white/10"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            aria-label="Close full-screen map"
            onClick={onToggleExpand}
            className="pointer-events-auto flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-display font-bold text-xs uppercase border-2 border-white/30 shadow-xl"
          >
            <X className="w-4 h-4" />
            <span>Close</span>
          </button>
        </div>

        {/* Bottom-Right Zoom & Recenter Controls */}
        <div className="fixed bottom-4 right-4 z-20 flex flex-col gap-2">
          <button
            type="button"
            aria-label="Center on player"
            onClick={() => setPan({ x: playerPos.x, y: playerPos.z })}
            className="w-10 h-10 rounded-xl bg-[#070B14]/92 border-2 border-[#38BDF8] text-[#38BDF8] flex items-center justify-center shadow-xl hover:bg-[#38BDF8] hover:text-black transition-colors"
          >
            <LocateFixed className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setFullZoom((z) => Math.min(5.5, +(z * 1.28).toFixed(2)))}
            className="w-10 h-10 rounded-xl bg-[#070B14]/92 border-2 border-white/35 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            <Plus className="w-5 h-5" />
          </button>
          <div className="px-2 py-0.5 rounded bg-[#070B14]/90 border border-white/20 text-center font-display text-[10px] font-bold text-[#FFE71C]">
            {fullZoom.toFixed(1)}×
          </div>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setFullZoom((z) => Math.max(0.45, +(z * 0.78).toFixed(2)))}
            className="w-10 h-10 rounded-xl bg-[#070B14]/92 border-2 border-white/35 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            <Minus className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom-Left Compact Legend */}
        <div className="fixed bottom-4 left-4 z-20 flex flex-wrap items-center gap-2 sm:gap-3 bg-[#070B14]/92 border border-white/25 rounded-xl px-3 py-2 text-[10px] font-condensed uppercase text-white/90">
          <span>🟡 Surface Veg/Fruit</span>
          <span className="text-[#38BDF8]">🔵 Floating Space Produce</span>
          <span className="text-[#FFD400]">● Gold Coins</span>
          <span className="text-[#EF4444]">● Discovered Aliens</span>
          <span className="text-[#FFE71C] font-bold">
            {wpDist !== null && wpDir ? `WAYPOINT: ${wpDist}m ${wpDir}` : zone.label}
          </span>
        </div>
      </div>
    );

    return mounted ? createPortal(fullMapOverlay, document.body) : null;
  }

  // ==========================================================
  // COMPACT CORNER RADAR MINIMAP
  // ==========================================================
  const size = isMobile ? 112 : 196;
  const scale = (isMobile ? 0.56 : 1.02) * zoom;
  const toMap = (wx: number, wz: number) => ({
    x: size / 2 + (wx - playerPos.x) * scale,
    y: size / 2 + (wz - playerPos.z) * scale,
  });
  const wp = activeWaypoint ? toMap(activeWaypoint[0], activeWaypoint[2]) : null;

  return (
    <div className="pointer-events-auto select-none flex flex-col gap-1">
      <div
        className="relative rounded-xl overflow-hidden border-2 border-[#BDD6E6]/45 bg-[#070B14]/90 shadow-[0_8px_28px_rgba(0,0,0,0.75)]"
        style={{ width: size, height: size }}
      >
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-10 px-1.5 bg-[#070B14]/90 border border-[#BDD6E6]/35 rounded text-[9px] font-display font-bold text-[#F4EFE6]">
          N
        </div>
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 px-1 bg-[#070B14]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          S
        </div>
        <div className="absolute left-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#070B14]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          W
        </div>
        <div className="absolute right-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#070B14]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          E
        </div>

        {/* Corner Map Controls */}
        <div className="absolute top-1.5 right-1.5 z-10 flex flex-col gap-1">
          <button
            type="button"
            aria-label="Toggle map size"
            onClick={onToggleExpand}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#FFE71C]/60 flex items-center justify-center text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Minus className="w-3 h-3" />
          </button>
        </div>

        <svg width={size} height={size} className="block cursor-pointer" onClick={onToggleExpand}>
          {/* Cross-roads */}
          <line x1={toMap(-50, -4).x} y1={toMap(-50, -4).y} x2={toMap(50, -4).x} y2={toMap(50, -4).y} stroke="#1E293B" strokeWidth={3.5 * zoom} />
          <line x1={toMap(0, -48).x} y1={toMap(0, -48).y} x2={toMap(0, 48).x} y2={toMap(0, 48).y} stroke="#1E293B" strokeWidth={3.5 * zoom} />

          {/* Route Line */}
          {wp && (
            <line x1={size / 2} y1={size / 2} x2={wp.x} y2={wp.y} stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="4 3" />
          )}

          {/* Shops */}
          {LUNAR_SHOPS.map((shop) => {
            const pt = toMap(shop.position[0], shop.position[2]);
            return (
              <rect
                key={shop.id}
                x={pt.x - 4}
                y={pt.y - 4}
                width="8"
                height="8"
                rx="2"
                fill={shop.accent}
                stroke="#070B14"
                strokeWidth="1"
              />
            );
          })}

          {/* Major Landmarks */}
          {LANDMARKS.map((lm) => {
            const pt = toMap(lm.pos[0], lm.pos[2]);
            return (
              <circle
                key={lm.code}
                cx={pt.x}
                cy={pt.y}
                r={lm.size === "lg" ? 4.5 : 3.2}
                fill={lm.color}
                stroke="#070B14"
                strokeWidth="1"
              />
            );
          })}

          {/* Surface (yellow) & Space (cyan) Uncollected Ingredient Dots */}
          {ingredientNodes.map((node) => {
            const pt = toMap(node.position[0], node.position[2]);
            const isSpace = node.position[1] > 1.5;
            return (
              <circle
                key={node.id}
                cx={pt.x}
                cy={pt.y}
                r={isSpace ? 3.2 : 2.6}
                fill={isSpace ? "#38BDF8" : "#FBBF24"}
                stroke="#070B14"
                strokeWidth="0.7"
              />
            );
          })}

          {/* Discovered Alien Blips */}
          {aliens.map((a) => {
            if (!a.discovered || a.defeatedUntil > now) return null;
            const pt = toMap(a.position.x, a.position.z);
            return <circle key={a.id} cx={pt.x} cy={pt.y} r="3.6" fill="#E40712" stroke="#fff" strokeWidth="0.9" />;
          })}

          {wp && <circle cx={wp.x} cy={wp.y} r="7" fill="none" stroke="#FBBF24" strokeWidth="1.6" />}

          {/* Player Direction Chevron */}
          <g transform={`translate(${size / 2}, ${size / 2}) rotate(${(-playerRotY * 180) / Math.PI + 180})`}>
            <polygon points="0,-6.5 4.5,5.5 0,2.5 -4.5,5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        </svg>

        <div className="absolute bottom-0 left-0 right-0 bg-[#070B14]/88 px-2 py-0.5 text-[8px] sm:text-[9px] font-condensed uppercase tracking-wider text-[#BDD6E6] text-center border-t border-[#BDD6E6]/20 truncate">
          {wpDist !== null && wpDir ? `${zone.label} • ${wpDist}m ${wpDir}` : zone.label}
        </div>
      </div>
    </div>
  );
}

export const Minimap = React.memo(MinimapInner);
