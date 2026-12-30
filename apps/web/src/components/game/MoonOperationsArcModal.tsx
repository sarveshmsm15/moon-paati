"use client";

import React, { useState } from "react";
import { Clock, FileLock2, Globe, Radio, Sparkles, X } from "lucide-react";
import {
  ANCIENT_INVESTIGATION_ARCS,
  LOST_ASTRONAUT_LOGS,
  MULTI_REGION_CAMPAIGNS,
  SECRET_RESEARCH_FILES,
  TIMED_OPTIONAL_CHALLENGES,
  type MoonBatch18State,
} from "@moon-paati/game-core";

interface MoonOperationsArcModalProps {
  open: boolean;
  state: MoonBatch18State;
  onDecryptFile: (id: string) => void;
  onRecoverAstronaut: (id: string) => void;
  onSynthesizeArc: (id: string) => void;
  onCompleteTimed: (id: string) => void;
  onCompleteMultiRegion: (id: string) => void;
  onClose: () => void;
}

type Batch18Tab = "secret" | "lostcrew" | "timed" | "multiregion";

export function MoonOperationsArcModal({
  open,
  state,
  onDecryptFile,
  onRecoverAstronaut,
  onSynthesizeArc,
  onCompleteTimed,
  onCompleteMultiRegion,
  onClose,
}: MoonOperationsArcModalProps) {
  const [tab, setTab] = useState<Batch18Tab>("secret");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-ops-arc-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#6366F1]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#818CF8]">
              Secret Ops, Lost Crew &amp; Multi-Region (Phases 086–090)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Campaign XP: {state.campaignProgressXp} • Decrypted: {state.decryptedFileIds.length}/{SECRET_RESEARCH_FILES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Campaign Arcs"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "secret", label: "Secret & Arc" },
              { id: "lostcrew", label: "Lost Crew" },
              { id: "timed", label: "Timed Ops" },
              { id: "multiregion", label: "Multi-Region" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#6366F1] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "secret" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1">
                  <FileLock2 className="w-3.5 h-3.5" /> Secret Research Story (Phase 086)
                </div>
                {SECRET_RESEARCH_FILES.map((f) => {
                  const dec = state.decryptedFileIds.includes(f.id);
                  return (
                    <div
                      key={f.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-indigo-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{f.title}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {dec ? f.finding : f.facility}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={dec}
                        onClick={() => onDecryptFile(f.id)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {dec ? "Decrypted ✓" : "Decrypt"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Ancient Alien Arc (Phase 088)
                </div>
                {ANCIENT_INVESTIGATION_ARCS.map((arc) => {
                  const done = state.synthesizedArcIds.includes(arc.id);
                  return (
                    <div
                      key={arc.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{arc.title}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{arc.synthesis}</div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onSynthesizeArc(arc.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Linked ✓" : "Link Arc"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "lostcrew" && (
            <div className="space-y-2">
              {LOST_ASTRONAUT_LOGS.map((a) => {
                const rec = state.recoveredAstronautIds.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Radio className="w-3.5 h-3.5" /> {a.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{a.lastSignal}</div>
                    </div>
                    <button
                      type="button"
                      disabled={rec}
                      onClick={() => onRecoverAstronaut(a.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {rec ? "Rescued ✓" : "Rescue"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "timed" && (
            <div className="space-y-2">
              {TIMED_OPTIONAL_CHALLENGES.map((ch) => {
                const done = state.completedTimedIds.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" /> {ch.name} ({ch.deadlineSec}s)
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{ch.optionalNote}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteTimed(ch.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Cleared ✓" : "Run Sprint"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "multiregion" && (
            <div className="space-y-2">
              {MULTI_REGION_CAMPAIGNS.map((mr) => {
                const done = state.completedMultiRegionIds.includes(mr.id);
                return (
                  <div
                    key={mr.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5" /> {mr.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {mr.regions.join(" → ")} • {mr.objective}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteMultiRegion(mr.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Completed ✓" : "Dispatch"}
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
