"use client";

import React, { useEffect, useState } from "react";
import type { AlienEnemyState, Vector3Tuple } from "@moon-paati/shared-types";
import { getZoneAtPosition } from "@moon-paati/game-core";
import { WORLD_INTERACTABLES } from "./LunarSettlementScene";
import { LUNAR_SHOPS } from "./LunarShops3D";
import { O2_CITY_POS } from "./O2City3D";
import { MARS_OUTPOST_POS } from "./MarsDioramaOutpost";
import { Maximize2, Minimize2, Plus, Minus } from "lucide-react";

interface MinimapProps {
  playerPos: Vector3Tuple;
  playerRotY: number;
  aliens: AlienEnemyState[];
  activeWaypoint: [number, number, number] | null;
  inventoryMap: Record<string, number>;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectWaypoint?: (pos: [number, number, number] | null, label?: string) => void;
}

export function Minimap({
  playerPos,
  playerRotY,
  aliens,
  activeWaypoint,
  inventoryMap,
  expanded,
  onToggleExpand,
  onSelectWaypoint,
}: MinimapProps) {
  const [zoom, setZoom] = useState(1);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () =>
      setIsMobile(window.innerWidth < 1024 || window.innerHeight < 540);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const size = expanded ? (isMobile ? 204 : 300) : isMobile ? 112 : 204;
  const scale = (expanded ? (isMobile ? 1.05 : 1.55) : isMobile ? 0.58 : 1.05) * zoom;

  const toMap = (wx: number, wz: number) => {
    const cx = size / 2 + (wx - playerPos.x) * scale;
    const cy = size / 2 + (wz - playerPos.z) * scale;
    return { x: cx, y: cy };
  };

  const zone = getZoneAtPosition(playerPos.x, playerPos.z);
  const now = Date.now();

  const kitchen = toMap(0, -7);
  const greenhouse = toMap(18, -4);
  const supply = toMap(-18, -4);
  const rover = toMap(-6, 13);
  const alienZone = toMap(18, 18);
  const o2City = toMap(O2_CITY_POS[0], O2_CITY_POS[2]);
  const marsOutpost = toMap(MARS_OUTPOST_POS[0], MARS_OUTPOST_POS[2]);
  const loftOutpost = toMap(135, -135);
  const velOutpost = toMap(-135, 135);
  const swampCabin = toMap(0, 145);
  const woodenCabin = toMap(-85, 90);
  const streetRuins = toMap(-105, -28);
  const bastetStatue = toMap(85, 90);
  const alienWorld = toMap(165, 0);
  const stoneMonument = toMap(-165, 0);
  const moonForest = toMap(0, -145);
  const foodStall = toMap(34, -28);
  const vipCity = toMap(88, -172);
  const wp = activeWaypoint ? toMap(activeWaypoint[0], activeWaypoint[2]) : null;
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

  return (
    <div className="pointer-events-auto select-none flex flex-col gap-1">
      <div
        className="relative rounded-xl overflow-hidden border-2 border-[#BDD6E6]/45 bg-[#070B14]/88 backdrop-blur-md shadow-[0_8px_32px_rgba(0,0,0,0.75)] transition-all duration-200"
        style={{ width: size, height: size }}
      >
        {/* Cardinal Compass Badges (N / S / E / W) */}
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

        {/* Map Controls */}
        <div className="absolute top-1.5 right-1.5 z-10 flex flex-col gap-1">
          <button
            type="button"
            aria-label="Toggle map size"
            onClick={onToggleExpand}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435]"
          >
            <Minus className="w-3 h-3" />
          </button>
        </div>

        <svg width={size} height={size} className="block">
          {/* Lunar Grid & Roads */}
          <line x1={toMap(-50, -4).x} y1={toMap(-50, -4).y} x2={toMap(50, -4).x} y2={toMap(50, -4).y} stroke="#1E293B" strokeWidth={4 * zoom} />
          <line x1={toMap(0, -48).x} y1={toMap(0, -48).y} x2={toMap(0, 48).x} y2={toMap(0, 48).y} stroke="#1E293B" strokeWidth={4 * zoom} />

          {/* Zone Circles */}
          <circle cx={kitchen.x} cy={kitchen.y} r={5 * scale} fill="rgba(222,132,53,0.16)" stroke="#DE8435" strokeWidth="1" />
          <circle cx={greenhouse.x} cy={greenhouse.y} r={5.4 * scale} fill="rgba(74,222,128,0.16)" stroke="#4ADE80" strokeWidth="1" />
          <circle cx={supply.x} cy={supply.y} r={5 * scale} fill="rgba(56,189,248,0.16)" stroke="#38BDF8" strokeWidth="1" />
          <circle cx={alienZone.x} cy={alienZone.y} r={6 * scale} fill="rgba(168,85,247,0.18)" stroke="#A855F7" strokeWidth="1" />

          {/* O2 City Corner Metropolis (Click to set Waypoint) */}
          <g
            transform={`translate(${o2City.x}, ${o2City.y})`}
            className="cursor-pointer"
            onClick={() => onSelectWaypoint?.(O2_CITY_POS, "O2 City")}
          >
            <circle r={Math.max(7, 5 * scale)} fill="rgba(56,189,248,0.22)" stroke="#38BDF8" strokeWidth="1.5" />
            <text y="3" textAnchor="middle" fontSize="7" fill="#7DD3FC" fontWeight="bold">O2</text>
          </g>

          {/* Mars Diorama SE Corner Outpost (Click to set Waypoint) */}
          <g
            transform={`translate(${marsOutpost.x}, ${marsOutpost.y})`}
            className="cursor-pointer"
            onClick={() => onSelectWaypoint?.(MARS_OUTPOST_POS, "Mars Diorama")}
          >
            <circle r={Math.max(7, 5 * scale)} fill="rgba(249,115,22,0.24)" stroke="#F97316" strokeWidth="1.5" />
            <text y="3" textAnchor="middle" fontSize="5.5" fill="#FDBA74" fontWeight="bold">MARS</text>
          </g>

          {/* Command Loft NE Corner Outpost (Click to set Waypoint) */}
          <g
            transform={`translate(${loftOutpost.x}, ${loftOutpost.y})`}
            className="cursor-pointer"
            onClick={() => onSelectWaypoint?.([135, 0, -135], "Command Loft (NE)")}
          >
            <circle r={Math.max(7, 5 * scale)} fill="rgba(20,184,166,0.24)" stroke="#14B8A6" strokeWidth="1.5" />
            <text y="3" textAnchor="middle" fontSize="5.5" fill="#5EEAD4" fontWeight="bold">LOFT</text>
          </g>

          {/* Velnoria SW Corner Midnight Sanctuary (Click to set Waypoint) */}
          <g
            transform={`translate(${velOutpost.x}, ${velOutpost.y})`}
            className="cursor-pointer"
            onClick={() => onSelectWaypoint?.([-135, 0, 135], "Midnight Sanctuary (SW)")}
          >
            <circle r={Math.max(7, 5 * scale)} fill="rgba(168,85,247,0.26)" stroke="#A855F7" strokeWidth="1.5" />
            <text y="3" textAnchor="middle" fontSize="5.5" fill="#E9D5FF" fontWeight="bold">VEL</text>
          </g>

          {/* All Remaining Moon Landmarks (Swamp Cabin, Wooden Cabin, Street Ruins, Bastet Statue) */}
          {[
            { pt: swampCabin, pos: [0, 0, 145] as [number, number, number], label: "Swamp Cabin (S)", code: "SWP", col: "#22C55E" },
            { pt: woodenCabin, pos: [-85, 0, 90] as [number, number, number], label: "Wooden Cabin (SW)", code: "CAB", col: "#F59E0B" },
            { pt: streetRuins, pos: [-105, 0, -28] as [number, number, number], label: "Street Ruins (W)", code: "RUN", col: "#94A3B8" },
            { pt: bastetStatue, pos: [85, 0, 90] as [number, number, number], label: "Bastet Temple (SE)", code: "CAT", col: "#FACC15" },
            { pt: alienWorld, pos: [165, 0, 0] as [number, number, number], label: "Alien World (E)", code: "ALN", col: "#EC4899" },
            { pt: stoneMonument, pos: [-165, 0, 0] as [number, number, number], label: "Stone Monument (W)", code: "CEM", col: "#94A3B8" },
            { pt: moonForest, pos: [0, 0, -145] as [number, number, number], label: "Moon Forest (N)", code: "FOR", col: "#10B981" },
            { pt: foodStall, pos: [34, 0, -28] as [number, number, number], label: "Night Food Stall (NE)", code: "WOK", col: "#F97316" },
            { pt: vipCity, pos: [88, 0, -172] as [number, number, number], label: "VIP Moon City (NE)", code: "VIP", col: "#FACC15" },
          ].map((lm) => (
            <g
              key={lm.code}
              transform={`translate(${lm.pt.x}, ${lm.pt.y})`}
              className="cursor-pointer"
              onClick={() => onSelectWaypoint?.(lm.pos, lm.label)}
            >
              <circle r={Math.max(5.5, 4 * scale)} fill="rgba(15,23,42,0.85)" stroke={lm.col} strokeWidth="1.2" />
              <text y="2.5" textAnchor="middle" fontSize="5" fill={lm.col} fontWeight="bold">{lm.code}</text>
            </g>
          ))}

          {/* Route Guidance Line to Active Waypoint */}
          {wp && (
            <line
              x1={size / 2}
              y1={size / 2}
              x2={wp.x}
              y2={wp.y}
              stroke="#FBBF24"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          )}

          {/* 6 Distant Lunar Shops (Click to set Waypoint) */}
          {LUNAR_SHOPS.map((shop) => {
            const pt = toMap(shop.position[0], shop.position[2]);
            return (
              <g
                key={shop.id}
                transform={`translate(${pt.x}, ${pt.y})`}
                className="cursor-pointer"
                onClick={() => onSelectWaypoint?.(shop.position, shop.name)}
              >
                <rect x="-6.5" y="-6.5" width="13" height="13" rx="3" fill={shop.accent} stroke="#070B14" strokeWidth="1.2" />
                <text y="3" textAnchor="middle" fontSize="7.5" fill="#070B14" fontWeight="bold">
                  {shop.name[0]}
                </text>
              </g>
            );
          })}

          {/* Settlement Landmarks */}
          <g transform={`translate(${kitchen.x}, ${kitchen.y})`}>
            <circle r="6" fill="#22C55E" stroke="#fff" strokeWidth="1.2" />
            <text y="3" textAnchor="middle" fontSize="8" fill="#070B14" fontWeight="bold">K</text>
          </g>
          <g transform={`translate(${greenhouse.x}, ${greenhouse.y})`}>
            <circle r="5.5" fill="#4ADE80" stroke="#070B14" strokeWidth="1" />
            <text y="3" textAnchor="middle" fontSize="7" fill="#070B14" fontWeight="bold">G</text>
          </g>
          <g transform={`translate(${supply.x}, ${supply.y})`}>
            <circle r="5.5" fill="#38BDF8" stroke="#070B14" strokeWidth="1" />
            <text y="3" textAnchor="middle" fontSize="7" fill="#070B14" fontWeight="bold">S</text>
          </g>
          <rect x={rover.x - 3} y={rover.y - 3} width="6" height="6" fill="#F4EFE6" />

          {/* Ingredient ? Markers */}
          {WORLD_INTERACTABLES.filter((t) => t.kind === "ingredient" && t.itemId).map((node) => {
            const pt = toMap(node.position[0], node.position[2]);
            const collected = (inventoryMap[node.itemId!] ?? 0) > 0;
            if (collected) return null;
            return (
              <g key={node.id} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle r="5.5" fill="#FBBF24" stroke="#070B14" strokeWidth="1" />
                <text y="3" textAnchor="middle" fontSize="8" fill="#070B14" fontWeight="bold">?</text>
              </g>
            );
          })}

          {/* Discovered Alien Enemy Red Blips */}
          {aliens.map((a) => {
            if (!a.discovered || a.defeatedUntil > now) return null;
            const pt = toMap(a.position.x, a.position.z);
            return (
              <circle
                key={a.id}
                cx={pt.x}
                cy={pt.y}
                r="4.2"
                fill="#E40712"
                stroke="#fff"
                strokeWidth="1"
              />
            );
          })}

          {/* Active Waypoint Ring */}
          {wp && (
            <circle cx={wp.x} cy={wp.y} r="8" fill="none" stroke="#FBBF24" strokeWidth="1.8" />
          )}

          {/* Live Player Direction Chevron */}
          <g transform={`translate(${size / 2}, ${size / 2}) rotate(${(-playerRotY * 180) / Math.PI + 180})`}>
            <polygon points="0,-7 5,6 0,3 -5,6" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        </svg>

        {/* Current Location & Waypoint Direction Footer */}
        <div className="absolute bottom-0 left-0 right-0 bg-[#070B14]/85 px-2 py-0.5 text-[8px] sm:text-[9px] font-condensed uppercase tracking-wider text-[#BDD6E6] text-center border-t border-[#BDD6E6]/20 truncate">
          {wpDist !== null && wpDir ? `${zone.label} • ${wpDist}m ${wpDir}` : zone.label}
        </div>
      </div>
    </div>
  );
}
