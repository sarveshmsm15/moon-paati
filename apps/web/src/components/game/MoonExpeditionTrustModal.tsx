"use client";

import React, { useState } from "react";
import { Award, Compass, Gauge, GitMerge, HeartHandshake, X } from "lucide-react";
import {
  EXPEDITION_CAMPAIGN_STAGES,
  LEGENDARY_OPTIONAL_MISSIONS,
  MISSION_DIFFICULTY_PROFILES,
  MISSION_OUTCOME_VARIANTS,
  type MissionDifficultyTier,
  type MissionOutcomeVariant,
  type MoonBatch19State,
} from "@moon-paati/game-core";

interface MoonExpeditionTrustModalProps {
  open: boolean;
  state: MoonBatch19State;
  onAdvanceExpedition: () => void;
  onSetDifficulty: (t: MissionDifficultyTier) => void;
  onCompleteLegendary: (id: string) => void;
  onResolveOutcome: (o: MissionOutcomeVariant) => void;
  onBoostTrust: (who: "mitu" | "gautham" | "losh") => void;
  onClose: () => void;
}

type Batch19Tab = "expedition" | "difficulty" | "legendary" | "trust";

export function MoonExpeditionTrustModal({
  open,
  state,
  onAdvanceExpedition,
  onSetDifficulty,
  onCompleteLegendary,
  onResolveOutcome,
  onBoostTrust,
  onClose,
}: MoonExpeditionTrustModalProps) {
  const [tab, setTab] = useState<Batch19Tab>("expedition");

  if (!open) return null;

  const currentStage = EXPEDITION_CAMPAIGN_STAGES[state.expeditionStageIndex] ?? "Preparation";

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-expedition-trust-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#EAB308]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FACC15]">
              Expeditions, Difficulty &amp; Crew Trust (Phases 091–095)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Mastery XP: {state.masteryXp} • Mode: {state.difficulty}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Expedition & Trust"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "expedition", label: "Expedition" },
              { id: "difficulty", label: "Difficulty" },
              { id: "legendary", label: "Legendary" },
              { id: "trust", label: "Crew Trust" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#EAB308] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "expedition" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/35 space-y-2.5">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <Compass className="w-4 h-4" /> 6-Stage Expedition Campaign (Phase 091)
              </div>
              <div className="text-[11px] text-[#F4EFE6]">
                Active Stage ({state.expeditionStageIndex + 1}/6):{" "}
                <span className="font-bold text-amber-300">{currentStage}</span>
              </div>
              <button
                type="button"
                disabled={state.expeditionComplete}
                onClick={onAdvanceExpedition}
                className="w-full py-2 rounded-lg bg-[#EAB308] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.expeditionComplete ? "Extraction Complete ✓" : "Complete Stage"}
              </button>
            </div>
          )}

          {tab === "difficulty" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1">
                  <Gauge className="w-3.5 h-3.5" /> Mission Difficulty System (Phase 092)
                </div>
                {MISSION_DIFFICULTY_PROFILES.map((d) => (
                  <button
                    key={d.tier}
                    type="button"
                    onClick={() => onSetDifficulty(d.tier)}
                    className={`w-full p-2.5 rounded-xl border text-left cursor-pointer ${
                      state.difficulty === d.tier
                        ? "bg-sky-500/20 border-sky-400 text-white"
                        : "bg-[#111726] border-white/10 text-[#BDD6E6]"
                    }`}
                  >
                    <div className="font-bold">{d.tier} (O2 Drain {d.o2DrainMultiplier}x)</div>
                    <div className="text-[10px] opacity-80">{d.aiTacticsNote}</div>
                  </button>
                ))}
              </div>

              <div className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <GitMerge className="w-3.5 h-3.5" /> Outcome Variation (Phase 094)
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {MISSION_OUTCOME_VARIANTS.map((o) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => onResolveOutcome(o)}
                      className={`py-1.5 px-2.5 rounded-lg text-left text-[10px] font-bold uppercase cursor-pointer ${
                        state.selectedOutcome === o
                          ? "bg-purple-400 text-black"
                          : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "legendary" && (
            <div className="space-y-2">
              {LEGENDARY_OPTIONAL_MISSIONS.map((m) => {
                const done = state.completedLegendaryIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#111726] border border-yellow-400/35 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-yellow-200 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" /> {m.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Reward: {m.reward}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteLegendary(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#EAB308] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Claimed ✓" : "Undertake"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "trust" && (
            <div className="space-y-2">
              {(
                [
                  { key: "mitu", name: "Dr. Mitu (Chief Scientist)", val: state.trustScores.mitu },
                  { key: "gautham", name: "Gautham (HQ Operations PA)", val: state.trustScores.gautham },
                  { key: "losh", name: "LOSH (Starlight Ally)", val: state.trustScores.losh },
                ] as const
              ).map((c) => (
                <div
                  key={c.key}
                  className="p-3 rounded-xl bg-[#111726] border border-pink-400/30 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-pink-200 flex items-center gap-1.5">
                      <HeartHandshake className="w-3.5 h-3.5" /> {c.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Trust Level: {c.val}/100</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBoostTrust(c.key)}
                    className="px-3 py-1.5 rounded-lg bg-pink-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                  >
                    Bond (+10)
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
