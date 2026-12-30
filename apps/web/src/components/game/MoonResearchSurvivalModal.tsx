"use client";

import React, { useState } from "react";
import { Crosshair, Globe2, Landmark, ShieldPlus, Wind, X } from "lucide-react";
import {
  CIVILISATION_RECORDS,
  ENEMY_WEAKNESS_PROFILES,
  NON_LETHAL_TOOLS,
  OXYGEN_SURVIVAL_MISSIONS,
  type EcosystemBalanceState,
  type MoonBatch15State,
} from "@moon-paati/game-core";

interface MoonResearchSurvivalModalProps {
  open: boolean;
  state: MoonBatch15State;
  onCaptureNonLethal: (id: string) => void;
  onDiscoverWeakness: (id: string) => void;
  onCompleteO2Mission: (id: string) => void;
  onArchiveRecord: (id: string) => void;
  onSetEcosystem: (b: EcosystemBalanceState) => void;
  onClose: () => void;
}

type Batch15Tab = "nonlethal" | "weakness" | "o2" | "lore";

export function MoonResearchSurvivalModal({
  open,
  state,
  onCaptureNonLethal,
  onDiscoverWeakness,
  onCompleteO2Mission,
  onArchiveRecord,
  onSetEcosystem,
  onClose,
}: MoonResearchSurvivalModalProps) {
  const [tab, setTab] = useState<Batch15Tab>("nonlethal");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-research-survival-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#10B981]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              Non-Lethal, Weaknesses &amp; Ecosystem (Phases 071–075)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Mastery XP: {state.researchMasteryXp} • Ecosystem: {state.ecosystemState}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Research & Survival"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "nonlethal", label: "Non-Lethal" },
              { id: "weakness", label: "Weaknesses" },
              { id: "o2", label: "O2 Missions" },
              { id: "lore", label: "Civ & Eco" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#10B981] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "nonlethal" && (
            <div className="space-y-2">
              {NON_LETHAL_TOOLS.map((tool) => {
                const captured = state.capturedSpecimenIds.includes(tool.id);
                return (
                  <div
                    key={tool.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <ShieldPlus className="w-3.5 h-3.5" /> {tool.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Target: {tool.targetOrganism}</div>
                    </div>
                    <button
                      type="button"
                      disabled={captured}
                      onClick={() => onCaptureNonLethal(tool.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#10B981] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {captured ? "Contained ✓" : "Contain"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "weakness" && (
            <div className="space-y-2">
              {ENEMY_WEAKNESS_PROFILES.map((wk) => {
                const discovered = state.discoveredWeaknessIds.includes(wk.id);
                return (
                  <div
                    key={wk.id}
                    className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Crosshair className="w-3.5 h-3.5" /> {wk.enemyName}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {discovered ? `${wk.weakness} (${wk.damageMultiplier}x)` : "Scan tactical profile to reveal"}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={discovered}
                      onClick={() => onDiscoverWeakness(wk.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {discovered ? "Logged ✓" : "Analyze"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "o2" && (
            <div className="space-y-2">
              {OXYGEN_SURVIVAL_MISSIONS.map((m) => {
                const done = state.completedO2MissionIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Wind className="w-3.5 h-3.5" /> {m.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Max O2 Budget: {m.maxO2BudgetPct}%</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteO2Mission(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Completed ✓" : "Deploy"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "lore" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Landmark className="w-3.5 h-3.5" /> Alien Civilisation History (Phase 074)
                </div>
                {CIVILISATION_RECORDS.map((rec) => {
                  const archived = state.archivedRecordIds.includes(rec.id);
                  return (
                    <div
                      key={rec.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">
                          {rec.title} ({rec.epoch})
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{rec.loreSummary}</div>
                      </div>
                      <button
                        type="button"
                        disabled={archived}
                        onClick={() => onArchiveRecord(rec.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {archived ? "Archived ✓" : "Archive"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                  <Globe2 className="w-3.5 h-3.5" /> Ecosystem Simulation (Phase 075)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Balanced", "Hostile Surge", "Symbiotic Bloom"] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => onSetEcosystem(b)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        state.ecosystemState === b
                          ? "bg-teal-400 text-black"
                          : "bg-black/40 text-[#BDD6E6] hover:bg-white/10"
                      }`}
                    >
                      {b}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
