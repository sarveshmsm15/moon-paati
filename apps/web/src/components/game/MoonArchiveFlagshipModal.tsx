"use client";

import React, { useState } from "react";
import { BookOpen, Compass, FlaskConical, RefreshCw, Rocket, X } from "lucide-react";
import {
  ANCIENT_ARCHIVE_RECORDS,
  LEGENDARY_CRAFT_STAGES,
  MASTERY_RESEARCH_PROJECTS,
  POST_CAMPAIGN_EXPEDITIONS,
  type MoonBatch47State,
  type NgPlusDifficulty,
} from "@moon-paati/game-core";

interface MoonArchiveFlagshipModalProps {
  open: boolean;
  state: MoonBatch47State;
  onDecodeArchive: (id: string) => void;
  onCompleteMastery: (id: string) => void;
  onAdvanceFlagship: () => void;
  onLaunchPostExp: (id: string) => void;
  onStartNgPlus: (diff: NgPlusDifficulty) => void;
  onClose: () => void;
}

type Batch47Tab = "archive" | "mastery" | "flagship" | "expeditions" | "ngplus";

export function MoonArchiveFlagshipModal({
  open,
  state,
  onDecodeArchive,
  onCompleteMastery,
  onAdvanceFlagship,
  onLaunchPostExp,
  onStartNgPlus,
  onClose,
}: MoonArchiveFlagshipModalProps) {
  const [tab, setTab] = useState<Batch47Tab>("archive");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-archive-flagship-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#A855F7]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#C084FC]">
              Archive, Flagship &amp; NG+ (Phases 231–235)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Archive: {state.decodedArchiveIds.length}/{ANCIENT_ARCHIVE_RECORDS.length} • Flagship Stage:{" "}
              {state.legendaryCraftStage}/{LEGENDARY_CRAFT_STAGES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Archive & Flagship"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "archive", label: "Archive" },
              { id: "mastery", label: "Mastery" },
              { id: "flagship", label: "Flagship" },
              { id: "expeditions", label: "Post-Ops" },
              { id: "ngplus", label: "NG+" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#A855F7] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "archive" &&
            ANCIENT_ARCHIVE_RECORDS.map((rec) => {
              const decoded = state.decodedArchiveIds.includes(rec.id);
              return (
                <div
                  key={rec.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-purple-400" /> {rec.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {decoded ? rec.translation : `Era: ${rec.era}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={decoded}
                    onClick={() => onDecodeArchive(rec.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      decoded ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {decoded ? "Decoded ✓" : "Translate"}
                  </button>
                </div>
              );
            })}

          {tab === "mastery" &&
            MASTERY_RESEARCH_PROJECTS.map((mp) => {
              const done = state.completedMasteryIds.includes(mp.id);
              return (
                <div
                  key={mp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-sky-400" /> {mp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{mp.disciplines.join(" + ")}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteMastery(mp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {done ? "Mastered ✓" : "Synthesize"}
                  </button>
                </div>
              );
            })}

          {tab === "flagship" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Rocket className="w-3.5 h-3.5 text-amber-400" /> Optional Asteria Flagship Project
              </div>
              <div className="text-[10px] text-[#BDD6E6]/75">
                Preserves 7-Stage Campaign Spacecraft • Stage: {state.legendaryCraftStage}/
                {LEGENDARY_CRAFT_STAGES.length}
              </div>
              <button
                type="button"
                disabled={state.legendaryCraftStage >= LEGENDARY_CRAFT_STAGES.length}
                onClick={onAdvanceFlagship}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
              >
                Build Next Stage
              </button>
            </div>
          )}

          {tab === "expeditions" &&
            POST_CAMPAIGN_EXPEDITIONS.map((ex) => {
              const done = state.completedPostExpeditionIds.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-emerald-400" /> {ex.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{ex.zone}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onLaunchPostExp(ex.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {done ? "Cleared ✓" : "Deploy"}
                  </button>
                </div>
              );
            })}

          {tab === "ngplus" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400" /> New Game Plus (Original Save Protected)
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Active: {state.ngPlusActive ? "YES" : "NO"} • Difficulty: {state.ngPlusDifficulty}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["Standard", "Veteran", "Astronaut"] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => onStartNgPlus(diff)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.ngPlusActive && state.ngPlusDifficulty === diff
                        ? "bg-cyan-400 text-black"
                        : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
