"use client";

import React, { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { OrnateDivider } from "@/components/ui/OrnateDivider";
import { CornerDecoration } from "@/components/ui/CornerDecoration";
import { playSfx } from "@/lib/audio";

const SPICES = [
  { id: "turmeric", label: "Turmeric", color: "#FBBF24", emoji: "🟡" },
  { id: "chili", label: "Red Chili", color: "#E40712", emoji: "🌶️" },
  { id: "curry", label: "Curry Leaf", color: "#4ADE80", emoji: "🌿" },
  { id: "pepper", label: "Black Pepper", color: "#94A3B8", emoji: "⚫" },
];

const MEMORY_CARDS = ["🍛", "🌶️", "🌿", "🍅", "🧅", "☕", "🍛", "🌶️", "🌿", "🍅", "🧅", "☕"];

export default function ArcadePage() {
  const queryClient = useQueryClient();
  const [activeGame, setActiveGame] = useState<"crush" | "sorting" | "memory" | "zerog">("crush");
  const [statusMsg, setStatusMsg] = useState("");

  // --- MINI-GAME 1: INGREDIENT CRUSH ---
  const [grid, setGrid] = useState<number[]>(() =>
    Array.from({ length: 25 }, () => Math.floor(Math.random() * 4))
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [crushScore, setCrushScore] = useState(0);
  const [crushMoves, setCrushMoves] = useState(12);

  function checkAndClear(board: number[]): { next: number[]; gained: number } {
    const matched = new Set<number>();
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 3; c++) {
        const idx = r * 5 + c;
        if (board[idx] === board[idx + 1] && board[idx] === board[idx + 2]) {
          matched.add(idx);
          matched.add(idx + 1);
          matched.add(idx + 2);
        }
      }
    }
    for (let c = 0; c < 5; c++) {
      for (let r = 0; r < 3; r++) {
        const idx = r * 5 + c;
        if (board[idx] === board[idx + 5] && board[idx] === board[idx + 10]) {
          matched.add(idx);
          matched.add(idx + 5);
          matched.add(idx + 10);
        }
      }
    }
    if (matched.size === 0) return { next: board, gained: 0 };
    const next = [...board];
    for (const idx of matched) {
      next[idx] = Math.floor(Math.random() * 4);
    }
    return { next, gained: matched.size * 30 };
  }

  function handleTileClick(idx: number) {
    if (crushMoves <= 0) return;
    if (selected === null) {
      setSelected(idx);
      playSfx("hover");
      return;
    }
    const r1 = Math.floor(selected / 5);
    const c1 = selected % 5;
    const r2 = Math.floor(idx / 5);
    const c2 = idx % 5;
    if (Math.abs(r1 - r2) + Math.abs(c1 - c2) !== 1) {
      setSelected(idx);
      return;
    }
    const swapped = [...grid];
    [swapped[selected], swapped[idx]] = [swapped[idx], swapped[selected]];
    const { next, gained } = checkAndClear(swapped);
    if (gained > 0) {
      playSfx("collect");
      setGrid(next);
      setCrushScore((s) => s + gained);
    } else {
      playSfx("click");
      setGrid(swapped);
    }
    setCrushMoves((m) => m - 1);
    setSelected(null);
  }

  // --- MINI-GAME 2: SPICE SORTING ---
  const [sortScore, setSortScore] = useState(0);
  const [sortTime, setSortTime] = useState(20);
  const [sortRunning, setSortRunning] = useState(false);
  const [targetSpice, setTargetSpice] = useState(0);

  useEffect(() => {
    if (!sortRunning) return;
    if (sortTime <= 0) {
      setSortRunning(false);
      submitScore("spice_sorting", sortScore);
      return;
    }
    const t = setTimeout(() => setSortTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [sortRunning, sortTime]);

  // --- MINI-GAME 3: INGREDIENT MEMORY ---
  const [memDeck, setMemDeck] = useState<string[]>(() =>
    [...MEMORY_CARDS].sort(() => Math.random() - 0.5)
  );
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matchedMem, setMatchedMem] = useState<number[]>([]);
  const [memMoves, setMemMoves] = useState(0);

  function handleFlip(i: number) {
    if (flipped.length === 2 || flipped.includes(i) || matchedMem.includes(i)) return;
    playSfx("hover");
    const nextFlipped = [...flipped, i];
    setFlipped(nextFlipped);
    if (nextFlipped.length === 2) {
      setMemMoves((m) => m + 1);
      const [a, b] = nextFlipped;
      if (memDeck[a] === memDeck[b]) {
        playSfx("collect");
        const nextMatched = [...matchedMem, a, b];
        setMatchedMem(nextMatched);
        setFlipped([]);
        if (nextMatched.length === memDeck.length) {
          const finalScore = Math.max(120, 480 - memMoves * 20);
          submitScore("ingredient_memory", finalScore);
        }
      } else {
        setTimeout(() => setFlipped([]), 650);
      }
    }
  }

  // --- MINI-GAME 4: ZERO-G KITCHEN CATCH ---
  const [zgScore, setZgScore] = useState(0);
  const [zgTime, setZgTime] = useState(15);
  const [zgRunning, setZgRunning] = useState(false);
  const [zgOrb, setZgOrb] = useState({ x: 50, y: 50, emoji: "🍛" });

  useEffect(() => {
    if (!zgRunning) return;
    if (zgTime <= 0) {
      setZgRunning(false);
      submitScore("zero_g_kitchen", zgScore);
      return;
    }
    const t = setTimeout(() => setZgTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [zgRunning, zgTime]);

  async function submitScore(gameId: string, score: number) {
    setStatusMsg("Saving validated score...");
    try {
      const res = await fetch("/api/game/minigame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, score }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setStatusMsg(data.error || "Sign in to save mini-game rewards!");
        return;
      }
      const data = await res.json();
      playSfx("success");
      setStatusMsg(`Saved! +${data.rewardXp} XP & +${data.rewardCoins} Lunar Coins!`);
      queryClient.invalidateQueries({ queryKey: ["auth-me"] });
    } catch {
      setStatusMsg("Static preview mode — score recorded locally: " + score);
    }
  }

  return (
    <main className="min-h-screen pt-28 pb-16 px-6 bg-[#000015] text-white">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <p className="font-orbitron uppercase tracking-[0.26em] text-xs font-bold text-[#D91F40]">
            Playable Challenges • Server-Validated Rewards
          </p>
          <h1 className="section-title section-title--large text-white mt-2">
            Mini-Game Arcade
          </h1>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {[
            { id: "crush", label: "Ingredient Crush" },
            { id: "sorting", label: "Spice Sorting" },
            { id: "memory", label: "Ingredient Memory" },
            { id: "zerog", label: "Zero-G Kitchen" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveGame(tab.id as typeof activeGame);
                setStatusMsg("");
              }}
              className={`font-orbitron uppercase tracking-[0.14em] text-xs font-bold px-5 py-3 rounded-xl border transition-all ${
                activeGame === tab.id
                  ? "border-[#D91F40] bg-[#D91F40] text-white shadow-[0_0_24px_rgba(217,31,64,0.35)]"
                  : "border-white/15 bg-[#151026] text-white/75 hover:border-white/35"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {statusMsg && (
          <div className="text-center text-sm text-[#1DE29B] bg-[#151026] border border-[#1DE29B]/40 rounded-xl py-2.5 px-4 max-w-md mx-auto">
            {statusMsg}
          </div>
        )}

        {activeGame === "crush" && (
          <div className="relative max-w-md mx-auto bg-[#151026] border border-white/10 rounded-3xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-4 font-orbitron uppercase text-xs font-bold">
              <span className="text-[#FCD052]">Score: {crushScore}</span>
              <span className="text-white/75">Moves Left: {crushMoves}</span>
            </div>
            <div className="grid grid-cols-5 gap-2 mb-5">
              {grid.map((spIdx, idx) => {
                const sp = SPICES[spIdx];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleTileClick(idx)}
                    className={`h-14 rounded-xl flex items-center justify-center text-2xl border transition-transform ${
                      selected === idx
                        ? "border-[#D91F40] scale-105 bg-white/10"
                        : "border-white/10 bg-[#000015]/80"
                    }`}
                    style={{ boxShadow: `inset 0 0 10px ${sp.color}33` }}
                  >
                    {sp.emoji}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setGrid(Array.from({ length: 25 }, () => Math.floor(Math.random() * 4)));
                  setCrushScore(0);
                  setCrushMoves(12);
                  setStatusMsg("");
                }}
                className="flex-1 py-2.5 rounded-xl border border-white/20 text-xs font-orbitron uppercase tracking-wider text-white/80 hover:border-white/40"
              >
                Reset Board
              </button>
              <button
                type="button"
                onClick={() => submitScore("ingredient_crush", crushScore)}
                className="flex-1 py-2.5 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-bold text-xs font-orbitron uppercase tracking-wider transition-colors"
              >
                Claim Reward
              </button>
            </div>
          </div>
        )}

        {activeGame === "sorting" && (
          <div className="relative max-w-md mx-auto bg-[#151026] border border-white/10 rounded-3xl p-6 text-center space-y-5 shadow-2xl">
            <div className="flex justify-between font-orbitron uppercase text-xs font-bold">
              <span className="text-[#FCD052]">Score: {sortScore}</span>
              <span className="text-white/75">Time: {sortTime}s</span>
            </div>
            <div className="py-6 rounded-2xl bg-[#000015]/80 border border-white/10">
              <p className="text-[11px] font-orbitron uppercase text-white/60 mb-1">Paati asks for:</p>
              <p className="text-3xl mb-1">{SPICES[targetSpice].emoji}</p>
              <p className="font-orbitron text-xl font-bold text-white">{SPICES[targetSpice].label}</p>
            </div>
            {!sortRunning ? (
              <button
                type="button"
                onClick={() => {
                  setSortScore(0);
                  setSortTime(20);
                  setSortRunning(true);
                  setStatusMsg("");
                }}
                className="w-full py-3 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-bold font-orbitron uppercase tracking-widest text-xs transition-colors"
              >
                Start 20s Spice Blitz
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {SPICES.map((sp, i) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => {
                      if (i === targetSpice) {
                        playSfx("collect");
                        setSortScore((s) => s + 50);
                        setTargetSpice(Math.floor(Math.random() * 4));
                      } else {
                        playSfx("error");
                        setSortScore((s) => Math.max(0, s - 20));
                      }
                    }}
                    className="py-3 rounded-xl bg-[#000015]/80 border border-white/15 hover:border-[#D91F40] text-xs font-orbitron uppercase tracking-wider transition-colors"
                  >
                    {sp.emoji} {sp.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeGame === "memory" && (
          <div className="relative max-w-md mx-auto bg-[#151026] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between font-orbitron uppercase text-xs font-bold">
              <span className="text-[#1DE29B]">Matched: {matchedMem.length / 2}/6</span>
              <span className="text-white/75">Moves: {memMoves}</span>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {memDeck.map((emoji, i) => {
                const isOpen = flipped.includes(i) || matchedMem.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleFlip(i)}
                    className={`h-16 rounded-xl text-2xl border transition-all ${
                      isOpen ? "bg-[#100F2C] border-[#D91F40]" : "bg-[#000015]/80 border-white/15"
                    }`}
                  >
                    {isOpen ? emoji : "?"}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMemDeck([...MEMORY_CARDS].sort(() => Math.random() - 0.5));
                setFlipped([]);
                setMatchedMem([]);
                setMemMoves(0);
                setStatusMsg("");
              }}
              className="w-full py-2.5 rounded-xl border border-white/20 text-xs font-orbitron uppercase text-white/80 hover:border-white/40"
            >
              Shuffle New Deck
            </button>
          </div>
        )}

        {activeGame === "zerog" && (
          <div className="relative max-w-md mx-auto bg-[#151026] border border-white/10 rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between font-orbitron uppercase text-xs font-bold">
              <span className="text-[#FCD052]">Caught: {zgScore}</span>
              <span className="text-white/75">Time: {zgTime}s</span>
            </div>
            <div className="relative h-64 rounded-2xl bg-[#000015]/80 border border-white/10 overflow-hidden">
              {zgRunning ? (
                <button
                  type="button"
                  onClick={() => {
                    playSfx("collect");
                    setZgScore((s) => s + 40);
                    const icons = ["🍛", "🌶️", "🌿", "☕", "🍅"];
                    setZgOrb({
                      x: 10 + Math.random() * 75,
                      y: 12 + Math.random() * 72,
                      emoji: icons[Math.floor(Math.random() * icons.length)],
                    });
                  }}
                  style={{ left: `${zgOrb.x}%`, top: `${zgOrb.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#D91F40]/25 border border-[#D91F40] text-2xl flex items-center justify-center hover:scale-110 transition-transform"
                >
                  {zgOrb.emoji}
                </button>
              ) : (
                <div className="h-full flex items-center justify-center text-xs text-white/60 px-6 text-center font-roboto">
                  Catch floating zero-gravity dishes before they drift out of Paati&apos;s dome!
                </div>
              )}
            </div>
            {!zgRunning && (
              <button
                type="button"
                onClick={() => {
                  setZgScore(0);
                  setZgTime(15);
                  setZgRunning(true);
                  setStatusMsg("");
                }}
                className="w-full py-3 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-bold font-orbitron uppercase tracking-widest text-xs transition-colors"
              >
                Start Zero-G Catch (15s)
              </button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
