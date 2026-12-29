"use client";

import React, { useState } from "react";
import {
  BASE_MODULES_10,
  CRAFTING_RECIPES,
  EXPANSION_ACHIEVEMENTS,
  HUNT_ITEMS,
  LUNAR_RACE_TRACK,
  canCraftRecipe,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";
import { Award, Building2, Flag, Hammer, Navigation, X } from "lucide-react";

type TabId = "craft" | "base" | "race" | "achievements";

interface CraftAndSocialModalProps {
  inventory: Record<string, number>;
  claimedAchievementIds: string[];
  bestLapSec: number | null;
  builtBaseModules?: Record<string, number>;
  coins?: number;
  onUpgradeBaseModule?: (id: string, costCoins: number, name: string) => void;
  onCraft: (inputs: Record<string, number>, outputItemId: string, outputQty: number, xp: number, name: string) => void;
  onCompleteLap: (lapSec: number) => void;
  onClaimAchievement: (id: string, coins: number, xp: number, title: string) => void;
  onSetWaypoint: (pos: [number, number, number], label: string) => void;
  onClose: () => void;
}

export function CraftAndSocialModal({
  inventory,
  claimedAchievementIds,
  bestLapSec,
  builtBaseModules = {},
  coins = 0,
  onUpgradeBaseModule,
  onCraft,
  onCompleteLap,
  onClaimAchievement,
  onSetWaypoint,
  onClose,
}: CraftAndSocialModalProps) {
  const [tab, setTab] = useState<TabId>("craft");
  const [nextGateIdx, setNextGateIdx] = useState(0);
  const [lapStartMs, setLapStartMs] = useState<number | null>(null);

  const itemName = (id: string) => HUNT_ITEMS.find((i) => i.id === id)?.name ?? id;

  const handleGateClick = (idx: number) => {
    const cp = LUNAR_RACE_TRACK[idx];
    if (idx === 0 && lapStartMs === null) {
      setLapStartMs(Date.now());
    }
    if (idx === nextGateIdx) {
      playSfx("click");
      if (idx === LUNAR_RACE_TRACK.length - 1) {
        const elapsed = lapStartMs ? Math.max(8, Math.round((Date.now() - lapStartMs) / 1000)) : 28;
        onCompleteLap(elapsed);
        setNextGateIdx(0);
        setLapStartMs(null);
        playSfx("success");
      } else {
        setNextGateIdx(idx + 1);
      }
    } else {
      onSetWaypoint(cp.pos, cp.label);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl border border-white/15 bg-[#070b18]/95 text-white shadow-[0_28px_80px_rgba(245,158,11,0.22)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-[#241608] via-[#111528] to-[#0a1c2b]">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-300">
              Milestones 7–9 • Refining, Racing &amp; Mastery
            </div>
            <h2 className="text-lg sm:text-2xl font-extrabold italic uppercase">
              Lunar Forge &amp; Race Club
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
            aria-label="Close Craft & Race Hub"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2 border-b border-white/10 flex gap-2 bg-black/40 overflow-x-auto">
          {([
            { id: "craft", label: "Refining & Craft", icon: Hammer },
            { id: "base", label: "Moon Base (10)", icon: Building2 },
            { id: "race", label: "Lunar Race Track", icon: Flag },
            { id: "achievements", label: "Achievements", icon: Award },
          ] as const).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
                  tab === t.id
                    ? "bg-gradient-to-r from-amber-500 to-fuchsia-600 text-white"
                    : "bg-white/5 text-white/70 border border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {tab === "craft" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {CRAFTING_RECIPES.map((r) => {
                const check = canCraftRecipe(r, inventory);
                return (
                  <div key={r.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-base">{r.emoji} {r.name}</span>
                        <span className="text-[10px] uppercase text-amber-300">{r.category}</span>
                      </div>
                      <p className="text-[11px] text-white/65 mt-1">{r.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {Object.entries(r.inputs).map(([id, need]) => {
                          const have = inventory[id] ?? 0;
                          return (
                            <span
                              key={id}
                              className={`text-[10px] px-2 py-0.5 rounded-full border ${
                                have >= need
                                  ? "bg-emerald-500/20 border-emerald-400/40 text-emerald-200"
                                  : "bg-rose-500/15 border-rose-400/35 text-rose-200"
                              }`}
                            >
                              {itemName(id)} {have}/{need}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!check.ok}
                      onClick={() => {
                        if (!check.ok) return;
                        onCraft(r.inputs, r.outputItemId, r.outputQty, r.rewardXp, r.name);
                        playSfx("success");
                      }}
                      className={`w-full py-2 rounded-full text-xs font-bold ${
                        check.ok
                          ? "bg-gradient-to-r from-amber-500 to-orange-500 text-black cursor-pointer hover:brightness-110"
                          : "bg-white/10 text-white/40 cursor-not-allowed"
                      }`}
                    >
                      {check.ok ? `Craft → +${r.outputQty} ${itemName(r.outputItemId)}` : "Need Materials"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "race" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-sky-400/35 bg-sky-500/10 p-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-sky-200">
                  🏁 6-Gate Crater Circuit • Next Gate: #{nextGateIdx + 1}
                </span>
                <span className="text-amber-300 font-bold">
                  Best Lap: {bestLapSec !== null ? `${bestLapSec}s` : "Not set"}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {LUNAR_RACE_TRACK.map((cp, idx) => (
                  <div key={cp.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-2">
                    <div className="text-xs font-bold" style={{ color: cp.color }}>{cp.label}</div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleGateClick(idx)}
                        className={`flex-1 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                          idx === nextGateIdx
                            ? "bg-emerald-500 text-black"
                            : "bg-white/10 text-white/80"
                        }`}
                      >
                        {idx === nextGateIdx ? "Log Gate ✓" : "Track"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onSetWaypoint(cp.pos, cp.label);
                          onClose();
                        }}
                        className="px-2.5 py-1.5 rounded-full bg-white/10 cursor-pointer"
                        title="Set Waypoint"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "base" && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-sky-500/10 border border-sky-400/30 px-4 py-2.5 text-xs">
                <span>
                  Constructed modules appear live in your 3D Lunar Settlement &amp; sync with Orbit.
                </span>
                <span className="font-bold text-amber-300">Balance: {coins} 🪙</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {BASE_MODULES_10.map((mod) => {
                  const lvl = builtBaseModules[mod.id] ?? 0;
                  const maxed = lvl >= mod.maxLevel;
                  const canAfford = coins >= mod.costCoins;
                  return (
                    <div key={mod.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex flex-col justify-between gap-2">
                      <div>
                        <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                          <span className="text-sky-300">{mod.powerDraw}</span>
                          <span className={lvl > 0 ? "text-emerald-300" : "text-white/50"}>
                            Lv.{lvl}/{mod.maxLevel}
                          </span>
                        </div>
                        <div className="text-sm font-bold mt-0.5">{mod.name}</div>
                        <div className="text-[11px] text-white/60 mt-0.5">{mod.role}</div>
                      </div>
                      <button
                        type="button"
                        disabled={maxed || !canAfford || !onUpgradeBaseModule}
                        onClick={() => {
                          if (!maxed && canAfford && onUpgradeBaseModule) {
                            onUpgradeBaseModule(mod.id, mod.costCoins, mod.name);
                            playSfx("success");
                          }
                        }}
                        className={`w-full py-1.5 rounded-full text-[11px] font-bold uppercase ${
                          maxed
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
                            : canAfford
                              ? "bg-gradient-to-r from-sky-500 to-emerald-500 text-black cursor-pointer hover:brightness-110"
                              : "bg-white/10 text-white/40 cursor-not-allowed"
                        }`}
                      >
                        {maxed
                          ? "Max Level ✓"
                          : lvl === 0
                            ? `Construct (${mod.costCoins} 🪙)`
                            : `Upgrade Lv.${lvl + 1} (${mod.costCoins} 🪙)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "achievements" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {EXPANSION_ACHIEVEMENTS.map((a) => {
                const claimed = claimedAchievementIds.includes(a.id);
                return (
                  <div key={a.id} className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold">{a.emoji} {a.title}</div>
                      <div className="text-[10px] text-amber-300 font-semibold">Title: {a.badge}</div>
                      <div className="text-[10px] text-white/60 mt-0.5">{a.requirement}</div>
                    </div>
                    <button
                      type="button"
                      disabled={claimed}
                      onClick={() => {
                        if (claimed) return;
                        onClaimAchievement(a.id, a.rewardCoins, a.rewardXp, a.title);
                        playSfx("success");
                      }}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold whitespace-nowrap ${
                        claimed
                          ? "bg-emerald-500/20 text-emerald-200 border border-emerald-400/40"
                          : "bg-gradient-to-r from-amber-500 to-fuchsia-600 text-white cursor-pointer"
                      }`}
                    >
                      {claimed ? "Claimed ✓" : `Claim +${a.rewardCoins}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
