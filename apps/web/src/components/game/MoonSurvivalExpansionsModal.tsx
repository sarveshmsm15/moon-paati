"use client";

import React, { useState } from "react";
import { AlertTriangle, BookOpen, Calendar, Globe, HeartPulse, X } from "lucide-react";
import {
  MONTHLY_STORY_CHAPTERS,
  QUARTERLY_EXPANSIONS,
  ROTATING_CHALLENGE_POOL,
  type MoonBatch48State,
} from "@moon-paati/game-core";

interface MoonSurvivalExpansionsModalProps {
  open: boolean;
  state: MoonBatch48State;
  onToggleSurvival: () => void;
  onTogglePermadeath: () => void;
  onClaimRotating: (id: string) => void;
  onUnlockMonthly: (id: string) => void;
  onActivateQuarterly: (id: string) => void;
  onClose: () => void;
}

type Batch48Tab = "survival" | "permadeath" | "weekly" | "monthly" | "quarterly";

export function MoonSurvivalExpansionsModal({
  open,
  state,
  onToggleSurvival,
  onTogglePermadeath,
  onClaimRotating,
  onUnlockMonthly,
  onActivateQuarterly,
  onClose,
}: MoonSurvivalExpansionsModalProps) {
  const [tab, setTab] = useState<Batch48Tab>("survival");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-survival-expansions-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F43F5E]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FB7185]">
              Survival, Ironman &amp; Expansions (Phases 236–240)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Survival: {state.survivalModeActive ? "ON" : "OFF"} • Chapters:{" "}
              {state.unlockedMonthlyIds.length}/{MONTHLY_STORY_CHAPTERS.length} • Expansions:{" "}
              {state.activeQuarterlyIds.length}/{QUARTERLY_EXPANSIONS.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Survival & Expansions"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "survival", label: "Survival" },
              { id: "permadeath", label: "Ironman" },
              { id: "weekly", label: "Rotating" },
              { id: "monthly", label: "Chapters" },
              { id: "quarterly", label: "Quarterly" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#F43F5E] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "survival" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <HeartPulse className="w-3.5 h-3.5 text-amber-400" /> Survival Expedition Mode
                </div>
                <div className="text-[10px] text-[#BDD6E6]/75">
                  O2, Battery &amp; Storm Planning ({state.survivalModeActive ? "Active" : "Standard"})
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSurvival}
                className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                {state.survivalModeActive ? "Disable" : "Enable"}
              </button>
            </div>
          )}

          {tab === "permadeath" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-rose-400/25 flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-400" /> Optional Permadeath Slot
                </div>
                <div className="text-[10px] text-[#BDD6E6]/75">
                  Separate opt-in challenge • Standard Campaign Protected
                </div>
              </div>
              <button
                type="button"
                onClick={onTogglePermadeath}
                className="px-2.5 py-1.5 rounded-lg bg-rose-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                {state.permadeathOptIn ? "Opted In ✓" : "Opt In"}
              </button>
            </div>
          )}

          {tab === "weekly" &&
            ROTATING_CHALLENGE_POOL.map((rc) => {
              const claimed = state.claimedRotatingIds.includes(rc.id);
              return (
                <div
                  key={rc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-cyan-400" /> {rc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {rc.discipline} • {rc.rewardLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={claimed}
                    onClick={() => onClaimRotating(rc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      claimed ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {claimed ? "Claimed ✓" : "Complete"}
                  </button>
                </div>
              );
            })}

          {tab === "monthly" &&
            MONTHLY_STORY_CHAPTERS.map((mc) => {
              const unlocked = state.unlockedMonthlyIds.includes(mc.id);
              return (
                <div
                  key={mc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400" /> {mc.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {unlocked ? mc.leadDialogue : `Discovery: ${mc.discovery}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={unlocked}
                    onClick={() => onUnlockMonthly(mc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      unlocked ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {unlocked ? "Unlocked ✓" : "Unlock"}
                  </button>
                </div>
              );
            })}

          {tab === "quarterly" &&
            QUARTERLY_EXPANSIONS.map((qe) => {
              const active = state.activeQuarterlyIds.includes(qe.id);
              return (
                <div
                  key={qe.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-sky-400" /> {qe.quarter}: {qe.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {qe.newEnvironment} • {qe.coreMechanic}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => onActivateQuarterly(qe.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Activate"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
