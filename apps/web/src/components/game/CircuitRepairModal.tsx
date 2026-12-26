"use client";

import React, { useMemo, useState } from "react";
import { Cpu, X, CheckCircle2, RotateCw, Zap } from "lucide-react";
import type { CharacterAbility } from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

// Each tile has base pipe openings: [top, right, bottom, left] (1 = open)
type PipeDef = {
  base: [number, number, number, number];
  rot: number; // 0, 1, 2, 3 (90deg steps)
  glyph: string;
};

// Guaranteed solvable 4x4 Oxygen Relay Circuit:
// Path: (0,0)IN -> (0,1) -> (1,1) -> (1,2) -> (2,2) -> (2,3) -> (3,3)OUT
const INITIAL_GRID: PipeDef[] = [
  // Row 0
  { base: [0, 1, 0, 1], rot: 1, glyph: "═" }, // needs 0 (E-W)
  { base: [0, 0, 1, 1], rot: 2, glyph: "╗" }, // needs 0 (S-W)
  { base: [0, 1, 1, 0], rot: 1, glyph: "╔" },
  { base: [0, 0, 1, 1], rot: 3, glyph: "╗" },
  // Row 1
  { base: [1, 1, 0, 0], rot: 2, glyph: "╚" },
  { base: [1, 1, 0, 0], rot: 3, glyph: "╚" }, // needs 0 (N-E)
  { base: [0, 0, 1, 1], rot: 1, glyph: "╗" }, // needs 0 (S-W)
  { base: [1, 0, 1, 0], rot: 1, glyph: "║" },
  // Row 2
  { base: [0, 1, 1, 0], rot: 2, glyph: "╔" },
  { base: [0, 1, 0, 1], rot: 1, glyph: "═" },
  { base: [1, 1, 0, 0], rot: 2, glyph: "╚" }, // needs 0 (N-E)
  { base: [0, 0, 1, 1], rot: 3, glyph: "╗" }, // needs 0 (S-W)
  // Row 3
  { base: [1, 1, 0, 0], rot: 1, glyph: "╚" },
  { base: [0, 1, 0, 1], rot: 1, glyph: "═" },
  { base: [1, 0, 0, 1], rot: 2, glyph: "╝" },
  { base: [1, 1, 0, 0], rot: 2, glyph: "╚" }, // needs 0 (N-E to OUT)
];

function rotateOpenings(base: [number, number, number, number], rot: number): [number, number, number, number] {
  const r = ((rot % 4) + 4) % 4;
  return [
    base[(4 - r) % 4],
    base[(5 - r) % 4],
    base[(6 - r) % 4],
    base[(7 - r) % 4],
  ];
}

function computePoweredSet(grid: PipeDef[]): Set<number> {
  const powered = new Set<number>();
  const q: number[] = [];
  // Power enters from left side of index 0
  if (rotateOpenings(grid[0].base, grid[0].rot)[3] === 1) {
    powered.add(0);
    q.push(0);
  }
  while (q.length > 0) {
    const idx = q.shift()!;
    const r = Math.floor(idx / 4);
    const c = idx % 4;
    const o = rotateOpenings(grid[idx].base, grid[idx].rot);
    const dirs: Array<[number, number, number, number]> = [
      [-1, 0, 0, 2],
      [0, 1, 1, 3],
      [1, 0, 2, 0],
      [0, -1, 3, 1],
    ];
    for (const [dr, dc, outDir, inDir] of dirs) {
      if (o[outDir] !== 1) continue;
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr > 3 || nc < 0 || nc > 3) continue;
      const nIdx = nr * 4 + nc;
      if (powered.has(nIdx)) continue;
      const no = rotateOpenings(grid[nIdx].base, grid[nIdx].rot);
      if (no[inDir] === 1) {
        powered.add(nIdx);
        q.push(nIdx);
      }
    }
  }
  return powered;
}

interface CircuitRepairModalProps {
  ability: CharacterAbility;
  alreadyRepaired: boolean;
  onSolved: (moves: number, xp: number, coins: number) => void;
  onClose: () => void;
}

export function CircuitRepairModal({
  ability,
  alreadyRepaired,
  onSolved,
  onClose,
}: CircuitRepairModalProps) {
  const [grid, setGrid] = useState<PipeDef[]>(() => INITIAL_GRID.map((t) => ({ ...t })));
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(alreadyRepaired);

  const powered = useMemo(() => computePoweredSet(grid), [grid]);
  const outConnected = powered.has(15) && rotateOpenings(grid[15].base, grid[15].rot)[1] === 1;

  const rotateTile = (idx: number) => {
    if (solved) return;
    playSfx("click");
    const next = grid.map((t, i) => (i === idx ? { ...t, rot: (t.rot + 1) % 4 } : t));
    setGrid(next);
    const nextMoves = moves + 1;
    setMoves(nextMoves);

    const nextPow = computePoweredSet(next);
    if (nextPow.has(15) && rotateOpenings(next[15].base, next[15].rot)[1] === 1) {
      setSolved(true);
      const mult = ability.id === "vikram" || ability.id === "meera" ? 1.4 : 1.0;
      const xp = Math.round(Math.max(90, 200 - nextMoves * 4) * mult);
      const coins = Math.round(Math.max(45, 110 - nextMoves * 2) * mult);
      playSfx("success");
      onSolved(nextMoves, xp, coins);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#081526] border-2 border-[#38BDF8] max-w-md w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#7DD3FC] flex items-center gap-2">
              <Cpu className="w-5 h-5 text-[#38BDF8]" /> Sci-Fi Lab Relay Repair
            </h2>
            <p className="text-[11px] text-[#BAE6FD]/80">
              Tap tiles to rotate &amp; route power from <strong>IN</strong> (top-left) to <strong>O2 OUT</strong> (bottom-right).
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Circuit Puzzle"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center justify-between text-xs font-mono font-bold px-1">
          <span className="text-[#FCD34D]">MOVES: {moves}</span>
          <span className={outConnected || solved ? "text-[#4ADE80]" : "text-[#38BDF8]"}>
            {outConnected || solved ? "O2 ONLINE!" : `POWERED: ${powered.size}/16`}
          </span>
        </div>

        {/* 4x4 Circuit Grid */}
        <div className="grid grid-cols-4 gap-2 bg-[#020617] p-3 rounded-2xl border border-[#38BDF8]/40">
          {grid.map((tile, i) => {
            const isLit = powered.has(i);
            const o = rotateOpenings(tile.base, tile.rot);
            return (
              <button
                key={i}
                type="button"
                onClick={() => rotateTile(i)}
                className={`relative aspect-square rounded-xl border-2 transition-all active:scale-90 flex items-center justify-center ${
                  isLit
                    ? "bg-[#0C4A6E] border-[#38BDF8] shadow-[0_0_16px_rgba(56,189,248,0.5)]"
                    : "bg-[#0F172A] border-white/15 hover:border-white/40"
                }`}
              >
                {/* Crisp CSS pipe arms */}
                <div className={`w-3.5 h-3.5 rounded-full ${isLit ? "bg-[#FDE047]" : "bg-[#64748B]"}`} />
                {o[0] === 1 && (
                  <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-1/2 ${isLit ? "bg-[#38BDF8]" : "bg-[#475569]"}`} />
                )}
                {o[1] === 1 && (
                  <div className={`absolute right-0 top-1/2 -translate-y-1/2 h-2.5 w-1/2 ${isLit ? "bg-[#38BDF8]" : "bg-[#475569]"}`} />
                )}
                {o[2] === 1 && (
                  <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-2.5 h-1/2 ${isLit ? "bg-[#38BDF8]" : "bg-[#475569]"}`} />
                )}
                {o[3] === 1 && (
                  <div className={`absolute left-0 top-1/2 -translate-y-1/2 h-2.5 w-1/2 ${isLit ? "bg-[#38BDF8]" : "bg-[#475569]"}`} />
                )}
                {i === 0 && (
                  <span className="absolute -left-2 text-[9px] font-bold bg-[#FACC15] text-[#212121] px-1 rounded">
                    IN
                  </span>
                )}
                {i === 15 && (
                  <span className="absolute -right-2 text-[9px] font-bold bg-[#4ADE80] text-[#052E16] px-1 rounded">
                    O2
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {solved ? (
          <div className="bg-[#052E16] border border-[#4ADE80] rounded-xl p-3.5 text-center space-y-2">
            <p className="font-display font-bold text-sm text-[#86EFAC] flex items-center justify-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Oxygen &amp; Supply Relay Restored!
            </p>
            <p className="text-[11px] text-[#BBF7D0]">
              Dr. Meera &amp; Cmdr. Vikram salute your wiring skills!
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-1.5 rounded-xl bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
            >
              Return to Lab
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
            <span className="flex items-center gap-1">
              <RotateCw className="w-3.5 h-3.5" /> Tap any tile to spin 90°
            </span>
            <span className="flex items-center gap-1 text-[#FCD34D]">
              <Zap className="w-3.5 h-3.5" /> Vikram/Meera: +40% bonus
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
