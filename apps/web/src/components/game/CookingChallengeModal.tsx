"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Flame, Sparkles, CheckCircle2, X, RotateCcw } from "lucide-react";
import { RECIPES, canCookRecipe, type CharacterAbility } from "@moon-paati/game-core";
import type { RecipeDefinition } from "@moon-paati/shared-types";
import { playSfx } from "@/lib/audio";

interface FloatingTopping {
  id: number;
  emoji: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  caught: boolean;
}

interface CookingChallengeModalProps {
  invMap: Record<string, number>;
  ability: CharacterAbility;
  onClose: () => void;
  onComplete: (result: {
    recipe: RecipeDefinition;
    grade: "S" | "A" | "B" | "BURNT";
    bonusXp: number;
    bonusCoins: number;
    combo: number;
  }) => void;
}

const TOPPINGS = ["🧅", "🌶️", "🌿", "🍅", "🧈"];

export function CookingChallengeModal({
  invMap,
  ability,
  onClose,
  onComplete,
}: CookingChallengeModalProps) {
  const [phase, setPhase] = useState<"menu" | "prep" | "spread" | "flip" | "catch" | "result">("menu");
  const [activeRecipe, setActiveRecipe] = useState<RecipeDefinition | null>(null);
  const [prepPct, setPrepPct] = useState(0);
  const [spreadPct, setSpreadPct] = useState(0);
  const [heatPos, setHeatPos] = useState(10);
  const [heatDir, setHeatDir] = useState(1);
  const [flipGrade, setFlipGrade] = useState<"S" | "A" | "B" | "BURNT">("A");
  const [catchTime, setCatchTime] = useState(10);
  const [catchCombo, setCatchCombo] = useState(0);
  const [toppings, setToppings] = useState<FloatingTopping[]>([]);
  const [resultData, setResultData] = useState<{
    grade: "S" | "A" | "B" | "BURNT";
    xp: number;
    coins: number;
    paatiLine: string;
  } | null>(null);

  const flipDirRef = useRef(1);

  const startRecipe = useCallback((recipe: RecipeDefinition) => {
    setActiveRecipe(recipe);
    setPrepPct(0);
    setSpreadPct(0);
    setHeatPos(10);
    flipDirRef.current = 1;
    setHeatDir(1);
    setCatchCombo(0);
    setCatchTime(9);
    setResultData(null);
    playSfx("cook");
    setPhase("prep");
  }, []);

  // Phase 2: Flip heat needle animation
  useEffect(() => {
    if (phase !== "flip") return;
    const id = window.setInterval(() => {
      setHeatPos((p) => {
        const speed = 2.6;
        let next = p + flipDirRef.current * speed;
        if (next >= 98) {
          next = 98;
          flipDirRef.current = -1;
          setHeatDir(-1);
        } else if (next <= 2) {
          next = 2;
          flipDirRef.current = 1;
          setHeatDir(1);
        }
        return next;
      });
    }, 24);
    return () => window.clearInterval(id);
  }, [phase]);

  // Phase 3: Zero-G Floating Topping Catch!
  useEffect(() => {
    if (phase !== "catch") return;
    const initial: FloatingTopping[] = Array.from({ length: 7 }, (_, i) => ({
      id: i + 1,
      emoji: TOPPINGS[i % TOPPINGS.length],
      x: 12 + ((i * 13) % 76),
      y: 18 + ((i * 19) % 62),
      vx: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 3) * 0.2),
      vy: (i % 3 === 0 ? -1 : 1) * (0.35 + (i % 2) * 0.22),
      caught: false,
    }));
    setToppings(initial);

    const moveId = window.setInterval(() => {
      setToppings((prev) =>
        prev.map((tp) => {
          if (tp.caught) return tp;
          let nx = tp.x + tp.vx * 1.4;
          let ny = tp.y + tp.vy * 1.4;
          let nvx = tp.vx;
          let nvy = tp.vy;
          if (nx < 8 || nx > 90) nvx *= -1;
          if (ny < 12 || ny > 85) nvy *= -1;
          return {
            ...tp,
            x: Math.max(8, Math.min(90, nx)),
            y: Math.max(12, Math.min(85, ny)),
            vx: nvx,
            vy: nvy,
          };
        })
      );
    }, 40);

    const timerId = window.setInterval(() => {
      setCatchTime((t) => (t <= 1 ? 0 : t - 1));
    }, 1000);

    return () => {
      window.clearInterval(moveId);
      window.clearInterval(timerId);
    };
  }, [phase]);

  // Finish when timer ends or all toppings caught
  const finishCooking = useCallback(
    (grade: "S" | "A" | "B" | "BURNT", caughtCount: number) => {
      if (!activeRecipe) return;
      const gradeMult = grade === "S" ? 1.5 : grade === "A" ? 1.2 : grade === "B" ? 1.0 : 0.45;
      const totalXp = Math.round(
        (activeRecipe.rewardXp * gradeMult + caughtCount * 18) * ability.cookRewardMult
      );
      const totalCoins = Math.round(
        (activeRecipe.rewardCoins * gradeMult + caughtCount * 8) * ability.coinBonusMult
      );
      const paatiLine =
        grade === "S"
          ? "Ahaa! Semma golden flip da! Moon-la idha vida super dosa kedaiyadhu!"
          : grade === "A"
            ? "Super-a vandhirukku! Chutney ready-a irukku, sooda saapdu!"
            : grade === "B"
              ? "Paravalla da, first attempt-ku okay! Next time innum crisp-a podu!"
              : "Aiyo! Black hole maari karugiduchu! Space helmet-la ottidum pola!";
      playSfx(grade === "BURNT" ? "error" : "success");
      setResultData({ grade, xp: totalXp, coins: totalCoins, paatiLine });
      setPhase("result");
      onComplete({
        recipe: activeRecipe,
        grade,
        bonusXp: totalXp,
        bonusCoins: totalCoins,
        combo: caughtCount,
      });
    },
    [activeRecipe, ability.coinBonusMult, ability.cookRewardMult, onComplete]
  );

  useEffect(() => {
    if (phase !== "catch") return;
    const allCaught = toppings.length > 0 && toppings.every((t) => t.caught);
    if (catchTime === 0 || allCaught) {
      finishCooking(flipGrade, catchCombo);
    }
  }, [phase, catchTime, toppings, flipGrade, catchCombo, finishCooking]);

  const handleSpreadTap = () => {
    playSfx("cook");
    const step = ability.id === "paati" || ability.id === "mani" ? 28 : 21;
    setSpreadPct((prev) => {
      const next = Math.min(100, prev + step);
      if (next >= 100) {
        setTimeout(() => setPhase("flip"), 220);
      }
      return next;
    });
  };

  const handleFlip = () => {
    // Perfect zone: 46–62 | Good zone: 30–78 | Burnt: edges!
    let grade: "S" | "A" | "B" | "BURNT" = "B";
    if (heatPos >= 45 && heatPos <= 62) grade = "S";
    else if (heatPos >= 28 && heatPos <= 78) grade = "A";
    else if (heatPos >= 86 || heatPos <= 14) grade = "BURNT";
    setFlipGrade(grade);
    playSfx(grade === "BURNT" ? "error" : grade === "S" ? "success" : "collect");
    setPhase("catch");
  };

  const handleCatch = (id: number) => {
    playSfx("collect");
    setCatchCombo((c) => c + 1);
    setToppings((prev) => prev.map((t) => (t.id === id ? { ...t, caught: true } : t)));
  };

  // Support Spacebar during Flip!
  useEffect(() => {
    if (phase !== "spread" && phase !== "flip") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " ") {
        e.preventDefault();
        if (phase === "spread") handleSpreadTap();
        else handleFlip();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <div className="bg-[#0B1221] border-2 border-[#F59E0B] max-w-xl w-full p-5 sm:p-6 space-y-4 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#FCD34D] flex items-center gap-2">
              <Flame className="w-5 h-5 text-[#F59E0B]" /> Paati&apos;s Zero-G Kitchen
            </h2>
            <p className="text-[11px] text-[#93C5FD]">
              {ability.emoji} {ability.name} Active • {ability.perkLabel}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close kitchen"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PHASE 0: RECIPE SELECTOR */}
        {phase === "menu" && (
          <div className="space-y-2.5 max-h-[60vh] overflow-y-auto pr-1">
            <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 px-3.5 py-2.5 text-[11px] text-amber-100 italic">
              &ldquo;Rex, my boy! Wash &amp; chop fresh Moon crops with care — the crew feast feeds our whole settlement and wakes the ancient spice shrines!&rdquo; — Paati
            </div>
            {RECIPES.map((recipe) => {
              const check = canCookRecipe(recipe, invMap);
              return (
                <div
                  key={recipe.id}
                  className="bg-[#111C33] border border-white/12 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm sm:text-base text-white">{recipe.name}</p>
                    <p className="text-[11px] text-[#CBD5E1]">{recipe.description}</p>
                    <p className="text-[10px] text-[#FCD34D] mt-1">
                      Needs:{" "}
                      {Object.entries(recipe.ingredients)
                        .map(([k, v]) => `${k.replace(/_/g, " ")} (${invMap[k] ?? 0}/${v})`)
                        .join(" • ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!check.ok}
                    onClick={() => startRecipe(recipe)}
                    className="px-4 py-2 rounded-xl bg-[#F59E0B] hover:bg-[#FBBF24] disabled:bg-slate-700 disabled:text-slate-400 text-[#0B1221] font-display uppercase font-bold text-xs shrink-0 flex items-center gap-1 transition-transform active:scale-95"
                  >
                    {check.ok ? <CheckCircle2 className="w-3.5 h-3.5" /> : null}
                    Cook!
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* PHASE 0.5: WASH, CHOP & GRIND PREP */}
        {phase === "prep" && activeRecipe && (
          <div className="text-center space-y-4 py-2">
            <p className="font-display text-sm uppercase tracking-wider text-[#FCD34D]">
              Prep • Wash, Chop &amp; Grind ({prepPct}%)
            </p>
            <div className="h-3 rounded-full bg-slate-800 overflow-hidden border border-slate-600 max-w-xs mx-auto">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-150"
                style={{ width: `${prepPct}%` }}
              />
            </div>
            <button
              type="button"
              onClick={() => {
                playSfx("collect");
                setPrepPct((prev) => {
                  const next = Math.min(100, prev + 34);
                  if (next >= 100) setTimeout(() => setPhase("spread"), 200);
                  return next;
                });
              }}
              className="px-7 py-3 rounded-full bg-gradient-to-r from-emerald-500 to-amber-400 text-[#0B1221] font-display font-extrabold uppercase text-xs tracking-wider cursor-pointer active:scale-95 transition"
            >
              🔪 Chop &amp; Grind Ingredients ({Math.min(3, Math.floor(prepPct / 34) + 1)}/3)
            </button>
          </div>
        )}

        {/* PHASE 1: BATTER SPREAD */}
        {phase === "spread" && activeRecipe && (
          <div className="text-center space-y-4 py-2">
            <p className="font-display text-sm uppercase tracking-wider text-[#FCD34D]">
              Step 1/3 • Swirl the Batter ({spreadPct}%)
            </p>
            <button
              type="button"
              onClick={handleSpreadTap}
              className="mx-auto w-44 h-44 rounded-full bg-[#1E293B] border-4 border-[#64748B] flex items-center justify-center relative shadow-inner active:scale-95 transition-transform"
              aria-label="Spread batter on hot tawa"
            >
              <div
                className="rounded-full bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#D97706] transition-all duration-150 shadow-lg"
                style={{
                  width: `${Math.max(22, spreadPct * 1.48)}px`,
                  height: `${Math.max(22, spreadPct * 1.48)}px`,
                }}
              />
              <span className="absolute bottom-2 text-[10px] font-display font-bold uppercase text-white/80">
                TAP / SPACE
              </span>
            </button>
            <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden">
              <div className="h-full bg-[#F59E0B] transition-all" style={{ width: `${spreadPct}%` }} />
            </div>
          </div>
        )}

        {/* PHASE 2: GOLDEN FLIP TIMING */}
        {phase === "flip" && activeRecipe && (
          <div className="text-center space-y-5 py-3">
            <p className="font-display text-sm uppercase tracking-wider text-[#FCD34D]">
              Step 2/3 • Hit FLIP in the Golden Zone!
            </p>
            <div className="relative w-full h-11 rounded-full bg-gradient-to-r from-[#DC2626] via-[#F59E0B] to-[#DC2626] border-2 border-white/40 overflow-hidden shadow-inner">
              {/* Golden Sweet Spot */}
              <div
                className="absolute top-0 bottom-0 bg-[#22C55E]/90 border-x-2 border-white flex items-center justify-center text-[10px] font-display font-bold text-[#052E16]"
                style={{ left: "45%", width: "17%" }}
              >
                S-RANK
              </div>
              {/* Moving Needle */}
              <div
                className="absolute top-0 bottom-0 w-2.5 bg-white shadow-[0_0_16px_#fff] rounded-full -translate-x-1/2"
                style={{ left: `${heatPos}%` }}
              />
            </div>
            <p className="text-xs text-[#CBD5E1]">
              {heatDir > 0 ? "Heating up →" : "Cooling swing ←"}
            </p>
            <button
              type="button"
              onClick={handleFlip}
              className="px-8 py-3 rounded-full bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-base uppercase tracking-wider shadow-xl active:scale-95 transition-transform"
            >
              🔄 FLIP DOSA! (SPACE)
            </button>
          </div>
        )}

        {/* PHASE 3: ZERO-G TOPPING CATCH */}
        {phase === "catch" && activeRecipe && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-display uppercase">
              <span className="text-[#4ADE80]">Step 3/3 • Catch Floating Toppings!</span>
              <span className="text-[#FCD34D]">
                Combo ×{catchCombo} • {catchTime}s
              </span>
            </div>
            <div className="relative w-full h-56 rounded-2xl bg-[radial-gradient(circle_at_center,#1E293B,#020617)] border-2 border-[#38BDF8]/60 overflow-hidden">
              {toppings.map(
                (tp) =>
                  !tp.caught && (
                    <button
                      key={tp.id}
                      type="button"
                      onClick={() => handleCatch(tp.id)}
                      style={{ left: `${tp.x}%`, top: `${tp.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 border-2 border-[#38BDF8] flex items-center justify-center text-2xl hover:scale-110 active:scale-90 transition-transform shadow-lg"
                    >
                      {tp.emoji}
                    </button>
                  )
              )}
            </div>
          </div>
        )}

        {/* PHASE 4: RESULT & REWARDS */}
        {phase === "result" && activeRecipe && resultData && (
          <div className="text-center space-y-4 py-2">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F59E0B]/20 border border-[#F59E0B]">
              <Sparkles className="w-4 h-4 text-[#FCD34D]" />
              <span className="font-display font-bold text-sm uppercase text-[#FCD34D]">
                {activeRecipe.name} • GRADE {resultData.grade}
              </span>
            </div>
            <p className="text-sm sm:text-base text-white italic">&ldquo;{resultData.paatiLine}&rdquo;</p>
            <div className="flex justify-center gap-4 text-xs font-mono font-bold">
              <span className="px-3 py-1.5 rounded-lg bg-[#052E16] border border-[#4ADE80] text-[#86EFAC]">
                +{resultData.xp} XP
              </span>
              <span className="px-3 py-1.5 rounded-lg bg-[#2B1908] border border-[#F59E0B] text-[#FCD34D]">
                +{resultData.coins} 🪙
              </span>
            </div>
            <div className="flex justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPhase("menu")}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-display font-bold text-xs uppercase flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Cook Again
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
              >
                Back to Moon
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
