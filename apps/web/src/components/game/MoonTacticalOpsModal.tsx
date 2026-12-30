"use client";

import React, { useState } from "react";
import { Crosshair, Flame, Orbit, ShieldCheck, Skull, X } from "lucide-react";
import {
  DEFENCE_OPERATION_STAGES,
  ENVIRONMENTAL_HAZARDS,
  TACTICAL_STANCES,
  ZERO_G_COMBAT_ZONES,
  type MoonBatch14State,
  type TacticalStance,
} from "@moon-paati/game-core";

interface MoonTacticalOpsModalProps {
  open: boolean;
  state: MoonBatch14State;
  onSelectStance: (s: TacticalStance) => void;
  onTriggerHazard: (id: string) => void;
  onEngageZeroG: (id: string) => void;
  onAdvanceDefence: () => void;
  onStrikeLegendary: () => void;
  onClose: () => void;
}

type Batch14Tab = "tactical" | "zerog" | "defence" | "legendary";

export function MoonTacticalOpsModal({
  open,
  state,
  onSelectStance,
  onTriggerHazard,
  onEngageZeroG,
  onAdvanceDefence,
  onStrikeLegendary,
  onClose,
}: MoonTacticalOpsModalProps) {
  const [tab, setTab] = useState<Batch14Tab>("tactical");

  if (!open) return null;

  const activeDefStage =
    DEFENCE_OPERATION_STAGES.find((s) => s.stage === state.defenceStage) ?? DEFENCE_OPERATION_STAGES[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-tactical-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Tactical Combat, Zero-G &amp; Titan Boss (Phases 066–070)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Tactical XP: {state.tacticalXp} • Stance: {state.activeStance} • Titan HP: {state.legendaryBossHpPct}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Tactical Ops"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "tactical", label: "Tactical" },
              { id: "zerog", label: "Zero-G" },
              { id: "defence", label: "Defence Ops" },
              { id: "legendary", label: "Titan Boss" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#38BDF8] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "tactical" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 space-y-2">
                <div className="font-bold text-sky-200 flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5" /> Tactical Stance (Phase 066)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {TACTICAL_STANCES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onSelectStance(st)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        state.activeStance === st
                          ? "bg-[#38BDF8] text-black"
                          : "bg-black/40 text-[#BDD6E6] hover:bg-white/10"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5" /> Environmental Hazards (Phase 067)
                </div>
                {ENVIRONMENTAL_HAZARDS.map((haz) => {
                  const triggered = state.triggeredHazardIds.includes(haz.id);
                  return (
                    <div
                      key={haz.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-orange-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{haz.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {haz.effect} • +{haz.damageBonus} DMG
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={triggered}
                        onClick={() => onTriggerHazard(haz.id)}
                        className="px-3 py-1.5 rounded-lg bg-orange-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {triggered ? "Detonated ✓" : "Trigger"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "zerog" && (
            <div className="space-y-2">
              {ZERO_G_COMBAT_ZONES.map((z) => {
                const cleared = state.clearedZeroGIds.includes(z.id);
                return (
                  <div
                    key={z.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1.5">
                        <Orbit className="w-3.5 h-3.5" /> {z.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{z.momentumRule}</div>
                    </div>
                    <button
                      type="button"
                      disabled={cleared}
                      onClick={() => onEngageZeroG(z.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {cleared ? "Cleared ✓" : "Engage"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "defence" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/35 space-y-2.5">
              <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" /> {activeDefStage.name}
              </div>
              <p className="text-[10px] text-[#BDD6E6]/80">Objective: {activeDefStage.objective}</p>
              <button
                type="button"
                disabled={state.defenceCompleted}
                onClick={onAdvanceDefence}
                className="w-full py-2 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.defenceCompleted ? "Operation Complete ✓" : "Complete Defence Stage"}
              </button>
            </div>
          )}

          {tab === "legendary" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-red-400/40 space-y-2.5">
              <div className="font-bold text-red-300 flex items-center gap-1.5">
                <Skull className="w-4 h-4" /> Astral Dreadnought Titan (Phase 070)
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/50 overflow-hidden border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-red-500 transition-all"
                  style={{ width: `${state.legendaryBossHpPct}%` }}
                />
              </div>
              <button
                type="button"
                disabled={state.legendaryBossDefeated}
                onClick={onStrikeLegendary}
                className="w-full py-2 rounded-lg bg-red-500 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-white text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.legendaryBossDefeated ? "Titan Vanquished ✓" : "Fire Orbital Rail-Strike (-50% HP)"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
