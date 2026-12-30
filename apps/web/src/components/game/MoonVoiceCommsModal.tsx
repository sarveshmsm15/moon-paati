"use client";

import React, { useState } from "react";
import { Mic, Radio, Users, Volume2, VolumeX, X } from "lucide-react";
import {
  CHARACTER_VOICE_LINES,
  NPC_VOICE_LIBRARY,
  VOICE_IDENTITY_PROFILES,
  type MoonBatch21State,
  type VoiceDialogueLine,
} from "@moon-paati/game-core";

interface MoonVoiceCommsModalProps {
  open: boolean;
  state: MoonBatch21State;
  onPlayLine: (line: VoiceDialogueLine) => void;
  onToggleMute: () => void;
  onClose: () => void;
}

type Batch21Tab = "crew" | "npc";

export function MoonVoiceCommsModal({
  open,
  state,
  onPlayLine,
  onToggleMute,
  onClose,
}: MoonVoiceCommsModalProps) {
  const [tab, setTab] = useState<Batch21Tab>("crew");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-voice-comms-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Character Voices &amp; NPC Comms (Phases 101–105)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Active Speaker: {state.activeSpeakerId ? state.activeSpeakerId.toUpperCase() : "STANDBY"} • Played:{" "}
              {state.playedLineIds.length}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Toggle Voice Mute"
              onClick={onToggleMute}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-[#BDD6E6] cursor-pointer"
            >
              {state.voiceMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>
            <button
              type="button"
              aria-label="Close Voice Comms"
              onClick={onClose}
              className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "crew", label: "Main Crew Voices" },
              { id: "npc", label: "NPC Voice Library" },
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
          {tab === "crew" && (
            <div className="space-y-2.5">
              <div className="grid grid-cols-2 gap-1.5">
                {Object.values(VOICE_IDENTITY_PROFILES).map((p) => (
                  <div key={p.speakerId} className="p-2 rounded-lg bg-[#111726] border border-white/10">
                    <div className="font-bold text-[11px]" style={{ color: p.accentColor }}>
                      <Mic className="w-3 h-3 inline mr-1" />
                      {p.displayName}
                    </div>
                    <div className="text-[9px] text-[#BDD6E6]/75">
                      {p.timbre} (P:{p.pitch} / R:{p.rate})
                    </div>
                  </div>
                ))}
              </div>
              {CHARACTER_VOICE_LINES.map((line) => {
                const played = state.playedLineIds.includes(line.id);
                return (
                  <div
                    key={line.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-[#F4EFE6]">
                        {line.speakerName} <span className="text-[10px] text-sky-300">({line.context})</span>
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{line.text}&rdquo;</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayLine(line)}
                      className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                    >
                      {played ? "Replay ✓" : "Speak"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "npc" && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                <Users className="w-3.5 h-3.5" /> Reusable NPC Voice Library (Phase 105)
              </div>
              {NPC_VOICE_LIBRARY.map((line) => {
                const played = state.playedLineIds.includes(line.id);
                return (
                  <div
                    key={line.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1">
                        <Radio className="w-3 h-3" /> {line.speakerName} ({line.context})
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{line.text}&rdquo;</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onPlayLine(line)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                    >
                      {played ? "Replay ✓" : "Speak"}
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
