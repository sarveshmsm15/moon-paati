"use client";

import React, { useState } from "react";
import { BookMarked, Compass, Heart, Search, Sparkles, X } from "lucide-react";
import {
  CHARACTER_MEMORY_TRIGGERS,
  HIDDEN_STORY_CHAPTERS,
  LONG_RUNNING_MYSTERY_CLUES,
  LOSH_RELATIONSHIP_CHAPTERS,
  MULTI_PART_INVESTIGATION,
  type MoonBatch17State,
} from "@moon-paati/game-core";

interface MoonMysteryNarrativeModalProps {
  open: boolean;
  state: MoonBatch17State;
  onAdvanceLosh: () => void;
  onRecordMemory: (id: string) => void;
  onUnlockHidden: (id: string) => void;
  onAdvanceInvestigation: () => void;
  onDiscoverClue: (id: string) => void;
  onClose: () => void;
}

type Batch17Tab = "losh" | "memory" | "hidden" | "mystery";

export function MoonMysteryNarrativeModal({
  open,
  state,
  onAdvanceLosh,
  onRecordMemory,
  onUnlockHidden,
  onAdvanceInvestigation,
  onDiscoverClue,
  onClose,
}: MoonMysteryNarrativeModalProps) {
  const [tab, setTab] = useState<Batch17Tab>("losh");

  if (!open) return null;

  const currentLosh =
    LOSH_RELATIONSHIP_CHAPTERS.find((c) => c.stage === state.loshStage) ?? LOSH_RELATIONSHIP_CHAPTERS[0];
  const currentInv =
    MULTI_PART_INVESTIGATION.find((s) => s.step === state.investigationStep) ?? MULTI_PART_INVESTIGATION[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-mystery-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F472B6]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F9A8D4]">
              LOSH Story, Memory &amp; Mysteries (Phases 081–085)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Narrative XP: {state.narrativeXp} • LOSH Stage {state.loshStage}/{LOSH_RELATIONSHIP_CHAPTERS.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Narrative & Mysteries"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "losh", label: "LOSH Story" },
              { id: "memory", label: "Memory" },
              { id: "hidden", label: "Hidden" },
              { id: "mystery", label: "Mysteries" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#F472B6] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "losh" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-pink-400/35 space-y-2.5">
              <div className="font-bold text-pink-300 flex items-center gap-1.5">
                <Heart className="w-4 h-4" /> {currentLosh.title} ({currentLosh.location})
              </div>
              <p className="text-[11px] italic text-[#F4EFE6]/90">{currentLosh.dialogue}</p>
              <button
                type="button"
                disabled={state.loshStage >= LOSH_RELATIONSHIP_CHAPTERS.length}
                onClick={onAdvanceLosh}
                className="w-full py-2 rounded-lg bg-[#F472B6] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.loshStage >= LOSH_RELATIONSHIP_CHAPTERS.length
                  ? "Bond Milestone Reached ✓"
                  : "Continue Wholesome Chapter"}
              </button>
            </div>
          )}

          {tab === "memory" && (
            <div className="space-y-2">
              {CHARACTER_MEMORY_TRIGGERS.map((m) => {
                const recorded = state.recordedMemoryIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200">
                        {m.character} — {m.eventTag}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {recorded ? m.responseLine : "Event memory awaiting sync"}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={recorded}
                      onClick={() => onRecordMemory(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {recorded ? "Remembered ✓" : "Sync"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "hidden" && (
            <div className="space-y-2">
              {HIDDEN_STORY_CHAPTERS.map((ch) => {
                const unlocked = state.unlockedHiddenChapterIds.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1.5">
                        <BookMarked className="w-3.5 h-3.5" /> {ch.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Unlock: {ch.unlockRequirement}</div>
                    </div>
                    <button
                      type="button"
                      disabled={unlocked}
                      onClick={() => onUnlockHidden(ch.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {unlocked ? "Unlocked ✓" : "Unlock"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "mystery" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 space-y-2">
                <div className="font-bold text-amber-200 flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5" /> Multi-Part Investigation (Step {state.investigationStep}/3)
                </div>
                <div className="text-[10px] text-[#BDD6E6]/80">
                  {currentInv.phaseName}: {currentInv.detail}
                </div>
                <button
                  type="button"
                  disabled={state.investigationSolved}
                  onClick={onAdvanceInvestigation}
                  className="w-full py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  {state.investigationSolved ? "Case Concluded ✓" : "Analyze Clue"}
                </button>
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" /> Long-Running Cross-World Mystery (Phase 085)
                </div>
                {LONG_RUNNING_MYSTERY_CLUES.map((clue) => {
                  const found = state.discoveredMysteryClueIds.includes(clue.id);
                  return (
                    <div
                      key={clue.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-teal-300" /> {clue.clueTitle}
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">Origin: {clue.world}</div>
                      </div>
                      <button
                        type="button"
                        disabled={found}
                        onClick={() => onDiscoverClue(clue.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {found ? "Logged ✓" : "Log Clue"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
