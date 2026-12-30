"use client";

import React, { useState } from "react";
import { Archive, Backpack, Clapperboard, Crown, Sparkles, X } from "lucide-react";
import {
  CINEMATIC_SCENES,
  MISSION_LOADOUT_OPTIONS,
  POST_CAMPAIGN_CHAPTERS,
  REPLAYABLE_MISSION_ARCHIVE,
  SECRET_ENDINGS,
  type MoonBatch20State,
} from "@moon-paati/game-core";

interface MoonEndgameArchiveModalProps {
  open: boolean;
  state: MoonBatch20State;
  onPlayCinematic: (id: string) => void;
  onSelectLoadout: (slot: "suit" | "tool" | "vehicle", val: string) => void;
  onReplayMission: (id: string) => void;
  onUnlockEnding: (id: string) => void;
  onAdvancePostCampaign: (id: string) => void;
  onClose: () => void;
}

type Batch20Tab = "cinematics" | "loadout" | "replay" | "endgame";

export function MoonEndgameArchiveModal({
  open,
  state,
  onPlayCinematic,
  onSelectLoadout,
  onReplayMission,
  onUnlockEnding,
  onAdvancePostCampaign,
  onClose,
}: MoonEndgameArchiveModalProps) {
  const [tab, setTab] = useState<Batch20Tab>("cinematics");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-endgame-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Cinematics, Loadout &amp; Post-Campaign (Phases 096–100)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Endgame XP: {state.endgameXp} • Suit: {state.loadout.suit}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Endgame Archive"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "cinematics", label: "Cinematics" },
              { id: "loadout", label: "Loadout" },
              { id: "replay", label: "Replay" },
              { id: "endgame", label: "Post-Story" },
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
          {tab === "cinematics" && (
            <div className="space-y-2">
              {CINEMATIC_SCENES.map((sc) => {
                const watched = state.watchedCinematicIds.includes(sc.id);
                return (
                  <div
                    key={sc.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Clapperboard className="w-3.5 h-3.5" /> {sc.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {sc.speaker} • {sc.cameraFraming} • {sc.expression}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayCinematic(sc.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {watched ? "Rewatch" : "Play Scene"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "loadout" && (
            <div className="space-y-2.5">
              {MISSION_LOADOUT_OPTIONS.map((grp) => (
                <div key={grp.slot} className="p-2.5 rounded-xl bg-[#111726] border border-white/10 space-y-1.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                    <Backpack className="w-3.5 h-3.5" /> {grp.slot} Loadout
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {grp.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => onSelectLoadout(grp.slot, opt)}
                        className={`py-1.5 px-1.5 rounded-lg text-[9px] font-bold cursor-pointer ${
                          state.loadout[grp.slot] === opt
                            ? "bg-amber-400 text-black"
                            : "bg-black/40 text-[#BDD6E6] hover:bg-white/10"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "replay" && (
            <div className="space-y-2">
              {REPLAYABLE_MISSION_ARCHIVE.map((m) => {
                const replayed = state.replayedMissionIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <Archive className="w-3.5 h-3.5" /> {m.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Challenge: {m.optionalChallenge}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReplayMission(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {replayed ? "Replayed ✓" : "Replay"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "endgame" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-yellow-300 flex items-center gap-1">
                  <Crown className="w-3.5 h-3.5" /> Secret Story Endings (Phase 099)
                </div>
                {SECRET_ENDINGS.map((end) => {
                  const unlocked = state.unlockedEndingIds.includes(end.id);
                  return (
                    <div
                      key={end.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-yellow-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{end.title}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{end.requirement}</div>
                      </div>
                      <button
                        type="button"
                        disabled={unlocked}
                        onClick={() => onUnlockEnding(end.id)}
                        className="px-3 py-1.5 rounded-lg bg-yellow-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {unlocked ? "Unlocked ✓" : "Unlock"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Post-Campaign Story (Phase 100)
                </div>
                {POST_CAMPAIGN_CHAPTERS.map((ch) => {
                  const done = state.completedPostCampaignIds.includes(ch.id);
                  return (
                    <div
                      key={ch.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{ch.title}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{ch.summary}</div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onAdvancePostCampaign(ch.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Complete ✓" : "Embark"}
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
