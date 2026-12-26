"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { X, Trophy, RotateCcw, Sparkles } from "lucide-react";
import { playSfx } from "@/lib/audio";

type PartyGameId = "rush" | "dance" | "meteor" | "sprint";

interface PartyMinigamesModalProps {
  onClose: () => void;
  onReward: (gameId: PartyGameId, score: number, xp: number, coins: number) => void;
}

const ARROWS = [
  { key: "ArrowLeft", label: "←", color: "#38BDF8" },
  { key: "ArrowUp", label: "↑", color: "#4ADE80" },
  { key: "ArrowDown", label: "↓", color: "#FACC15" },
  { key: "ArrowRight", label: "→", color: "#F472B6" },
];

const RUSH_ITEMS = [
  { icon: "🌾", name: "Rice" },
  { icon: "🧅", name: "Onion" },
  { icon: "🍅", name: "Tomato" },
  { icon: "🌶️", name: "Chili" },
  { icon: "🌿", name: "Curry" },
  { icon: "🪨", name: "Rock" },
];

export function PartyMinigamesModal({ onClose, onReward }: PartyMinigamesModalProps) {
  const [game, setGame] = useState<PartyGameId | "hub">("hub");
  const [timeLeft, setTimeLeft] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [bestScores, setBestScores] = useState<Record<string, number>>({});

  // Game 1: Zero-G Ingredient Rush
  const [targetIdx, setTargetIdx] = useState(0);
  const [rushGrid, setRushGrid] = useState<number[]>([0, 1, 2, 3, 4, 5]);

  // Game 2: Alien Dance Battle
  const [beatIdx, setBeatIdx] = useState(0);
  const [streak, setStreak] = useState(0);

  // Game 3: Meteor Shower Survival
  const [playerLane, setPlayerLane] = useState(2); // 0..4
  const [meteors, setMeteors] = useState<Array<{ id: number; lane: number; y: number }>>([]);
  const [meteorHit, setMeteorHit] = useState(false);
  const playerLaneRef = useRef(2);
  playerLaneRef.current = playerLane;

  // Game 4: Hoverboard Sprint
  const [sprintDist, setSprintDist] = useState(0);
  const [lastSide, setLastSide] = useState<"L" | "R" | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("moonpaati_party_bests_v1");
      if (raw) setBestScores(JSON.parse(raw));
    } catch {
      // ignore storage errors
    }
  }, []);

  const recordFinish = useCallback(
    (id: PartyGameId, finalScore: number) => {
      setFinished(true);
      const xp = Math.max(25, Math.min(200, Math.round(finalScore * 0.55)));
      const coins = Math.max(15, Math.min(120, Math.round(finalScore * 0.35)));
      setBestScores((prev) => {
        const next = { ...prev, [id]: Math.max(prev[id] ?? 0, finalScore) };
        try {
          localStorage.setItem("moonpaati_party_bests_v1", JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      playSfx("success");
      onReward(id, finalScore, xp, coins);
    },
    [onReward]
  );

  const startGame = (id: PartyGameId) => {
    setGame(id);
    setScore(0);
    setFinished(false);
    setStreak(0);
    setMeteorHit(false);
    setMeteors([]);
    setPlayerLane(2);
    setSprintDist(0);
    setLastSide(null);
    setTargetIdx(Math.floor(Math.random() * 5));
    setBeatIdx(Math.floor(Math.random() * 4));
    setRushGrid([0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5));
    setTimeLeft(id === "sprint" ? 12 : id === "dance" ? 16 : 18);
    playSfx("click");
  };

  // Global countdown timer
  useEffect(() => {
    if (game === "hub" || finished) return;
    if (timeLeft <= 0) {
      recordFinish(game, score);
      return;
    }
    const id = window.setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [game, finished, timeLeft, score, recordFinish]);

  // Meteor simulation tick
  useEffect(() => {
    if (game !== "meteor" || finished) return;
    const id = window.setInterval(() => {
      setMeteors((prev) => {
        const moved = prev
          .map((m) => ({ ...m, y: m.y + 11 }))
          .filter((m) => m.y <= 105);
        const hit = moved.some((m) => m.y >= 78 && m.y <= 94 && m.lane === playerLaneRef.current);
        if (hit) {
          setMeteorHit(true);
          playSfx("error");
          setScore((s) => Math.max(0, s - 15));
          setTimeout(() => setMeteorHit(false), 260);
          return moved.filter((m) => !(m.y >= 78 && m.y <= 94 && m.lane === playerLaneRef.current));
        }
        setScore((s) => s + 3);
        if (Math.random() < 0.48) {
          moved.push({ id: Date.now() + Math.random(), lane: Math.floor(Math.random() * 5), y: 0 });
        }
        return moved;
      });
    }, 260);
    return () => window.clearInterval(id);
  }, [game, finished]);

  // Keyboard support for Dance Battle & Meteor Survival
  useEffect(() => {
    if (game === "hub" || finished) return;
    const onKey = (e: KeyboardEvent) => {
      if (game === "dance") {
        const idx = ARROWS.findIndex((a) => a.key === e.key);
        if (idx >= 0) {
          e.preventDefault();
          handleDanceHit(idx);
        }
      } else if (game === "meteor") {
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") {
          setPlayerLane((l) => Math.max(0, l - 1));
        } else if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") {
          setPlayerLane((l) => Math.min(4, l + 1));
        }
      } else if (game === "sprint") {
        if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") handleSprintTap("L");
        if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") handleSprintTap("R");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const handleRushTap = (itemIdx: number) => {
    if (itemIdx === targetIdx) {
      playSfx("collect");
      setScore((s) => s + 25);
      setTargetIdx(Math.floor(Math.random() * 5));
      setRushGrid([0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5));
    } else {
      playSfx("error");
      setScore((s) => Math.max(0, s - 10));
    }
  };

  const handleDanceHit = (idx: number) => {
    if (idx === beatIdx) {
      playSfx("collect");
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setScore((s) => s + 18 + Math.min(20, nextStreak * 3));
      setBeatIdx(Math.floor(Math.random() * 4));
    } else {
      playSfx("error");
      setStreak(0);
    }
  };

  const handleSprintTap = (side: "L" | "R") => {
    const bonus = lastSide !== side ? 14 : 6;
    setLastSide(side);
    playSfx(lastSide !== side ? "jump" : "click");
    setSprintDist((d) => Math.min(100, d + bonus * 0.45));
    setScore((s) => s + bonus);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1221] border-2 border-[#38BDF8] max-w-2xl w-full p-5 sm:p-6 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#7DD3FC] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FACC15]" /> Lunar Party Arena
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">Win Lunar Coins &amp; XP right inside the Moon!</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Party Arena"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* HUB */}
        {game === "hub" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { id: "rush" as const, title: "Zero-G Ingredient Rush", emoji: "🌾", desc: "Grab Paati's requested floating ingredients fast!", color: "#4ADE80" },
              { id: "dance" as const, title: "Alien Dance Battle", emoji: "🕺", desc: "Match beat arrows to out-dance Chief Masala!", color: "#F472B6" },
              { id: "meteor" as const, title: "Meteor Shower Survival", emoji: "☄️", desc: "Dodge incoming moon meteors across 5 lanes!", color: "#F59E0B" },
              { id: "sprint" as const, title: "Hoverboard Sprint", emoji: "🛹", desc: "Alternate L / R boosts for max hover speed!", color: "#38BDF8" },
            ].map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => startGame(card.id)}
                className="text-left p-4 rounded-2xl bg-[#111C33] hover:bg-[#172645] border-2 border-white/12 hover:border-[#38BDF8] transition-all space-y-1.5 active:scale-98"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{card.emoji}</span>
                  <span className="text-[10px] font-mono font-bold text-[#FCD34D] flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> BEST {bestScores[card.id] ?? 0}
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-white" style={{ color: card.color }}>
                  {card.title}
                </p>
                <p className="text-[11px] text-[#CBD5E1]">{card.desc}</p>
              </button>
            ))}
          </div>
        )}

        {/* ACTIVE HEADER */}
        {game !== "hub" && !finished && (
          <div className="flex items-center justify-between bg-[#111C33] px-3.5 py-2 rounded-xl text-xs font-mono font-bold">
            <span className="text-[#7DD3FC]">⏱ {timeLeft}s</span>
            <span className="text-[#FCD34D]">SCORE {score}</span>
            <button
              type="button"
              onClick={() => setGame("hub")}
              className="text-[10px] uppercase font-display text-white/70 hover:text-white"
            >
              ← Hub
            </button>
          </div>
        )}

        {/* GAME 1: ZERO-G INGREDIENT RUSH */}
        {game === "rush" && !finished && (
          <div className="space-y-4 text-center py-1">
            <p className="text-sm font-display uppercase text-white">
              TAP ONLY: <span className="text-2xl align-middle">{RUSH_ITEMS[targetIdx].icon}</span>{" "}
              <span className="text-[#4ADE80]">{RUSH_ITEMS[targetIdx].name}</span>
            </p>
            <div className="grid grid-cols-3 gap-2.5">
              {rushGrid.map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleRushTap(idx)}
                  className="py-5 rounded-2xl bg-[#111C33] hover:bg-[#1E2E52] border-2 border-white/15 active:scale-90 transition-transform text-3xl"
                >
                  {RUSH_ITEMS[idx].icon}
                  <p className="text-[10px] font-display text-white/80 mt-1">{RUSH_ITEMS[idx].name}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* GAME 2: ALIEN DANCE BATTLE */}
        {game === "dance" && !finished && (
          <div className="space-y-4 text-center py-2">
            <p className="text-xs font-display uppercase text-[#F472B6]">
              Streak ×{streak} • Hit the glowing arrow!
            </p>
            <div className="mx-auto w-24 h-24 rounded-full border-4 border-[#F472B6] bg-[#1E1033] flex items-center justify-center text-5xl font-bold text-white shadow-[0_0_30px_rgba(244,114,182,0.5)]">
              {ARROWS[beatIdx].label}
            </div>
            <div className="grid grid-cols-4 gap-2 max-w-sm mx-auto">
              {ARROWS.map((a, i) => (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => handleDanceHit(i)}
                  className="py-4 rounded-xl bg-[#111C33] hover:bg-[#1E2E52] border-2 text-2xl font-bold text-white active:scale-90 transition-transform"
                  style={{ borderColor: a.color }}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* GAME 3: METEOR SHOWER SURVIVAL */}
        {game === "meteor" && !finished && (
          <div className="space-y-3">
            <div
              className={`relative w-full h-52 rounded-2xl border-2 overflow-hidden transition-colors ${
                meteorHit ? "bg-red-950/70 border-red-400" : "bg-[#020617] border-[#F59E0B]/60"
              }`}
            >
              {meteors.map((m) => (
                <div
                  key={m.id}
                  style={{ left: `${m.lane * 20 + 10}%`, top: `${m.y}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl"
                >
                  ☄️
                </div>
              ))}
              <div
                style={{ left: `${playerLane * 20 + 10}%` }}
                className="absolute bottom-3 -translate-x-1/2 text-3xl transition-all duration-100"
              >
                🧑‍🚀
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
              <button
                type="button"
                onClick={() => setPlayerLane((l) => Math.max(0, l - 1))}
                className="py-2.5 rounded-xl bg-[#111C33] border border-[#38BDF8] font-display font-bold text-white text-sm active:scale-95"
              >
                ← LEFT
              </button>
              <button
                type="button"
                onClick={() => setPlayerLane((l) => Math.min(4, l + 1))}
                className="py-2.5 rounded-xl bg-[#111C33] border border-[#38BDF8] font-display font-bold text-white text-sm active:scale-95"
              >
                RIGHT →
              </button>
            </div>
          </div>
        )}

        {/* GAME 4: HOVERBOARD SPRINT */}
        {game === "sprint" && !finished && (
          <div className="space-y-4 py-2 text-center">
            <p className="text-xs font-display uppercase text-[#38BDF8]">
              Alternate L and R fast for maximum turbo boost!
            </p>
            <div className="w-full h-10 bg-[#020617] border-2 border-[#38BDF8]/60 rounded-full relative overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0284C7] via-[#38BDF8] to-[#FACC15] transition-all duration-75"
                style={{ width: `${Math.min(100, sprintDist)}%` }}
              />
              <span
                className="absolute top-1/2 -translate-y-1/2 text-xl transition-all duration-75"
                style={{ left: `${Math.min(92, sprintDist)}%` }}
              >
                🛹
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <button
                type="button"
                onClick={() => handleSprintTap("L")}
                className={`py-5 rounded-2xl border-2 font-display font-bold text-lg active:scale-90 transition-transform ${
                  lastSide === "R" || lastSide === null
                    ? "bg-[#38BDF8] text-[#052E16] border-white"
                    : "bg-[#111C33] text-white/70 border-white/20"
                }`}
              >
                L • KICK
              </button>
              <button
                type="button"
                onClick={() => handleSprintTap("R")}
                className={`py-5 rounded-2xl border-2 font-display font-bold text-lg active:scale-90 transition-transform ${
                  lastSide === "L"
                    ? "bg-[#FACC15] text-[#212121] border-white"
                    : "bg-[#111C33] text-white/70 border-white/20"
                }`}
              >
                R • BOOST
              </button>
            </div>
          </div>
        )}

        {/* RESULT */}
        {game !== "hub" && finished && (
          <div className="text-center space-y-4 py-3">
            <Trophy className="w-12 h-12 text-[#FACC15] mx-auto" />
            <h3 className="font-display text-2xl font-bold text-white uppercase">
              Final Score: {score}
            </h3>
            <p className="text-xs text-[#86EFAC] font-mono font-bold">
              +{Math.max(25, Math.min(200, Math.round(score * 0.55)))} XP • +
              {Math.max(15, Math.min(120, Math.round(score * 0.35)))} 🪙 Lunar Coins
            </p>
            <div className="flex justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => startGame(game)}
                className="px-4 py-2 rounded-xl bg-[#38BDF8] text-[#070B14] font-display font-bold text-xs uppercase flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Play Again
              </button>
              <button
                type="button"
                onClick={() => setGame("hub")}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display font-bold text-xs uppercase"
              >
                More Games
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
