"use client";

import React, { useState } from "react";
import { Bot, Car, Database, HelpCircle, Waves, X } from "lucide-react";
import {
  ALIEN_AUDIO_PATTERNS,
  CENTRAL_DIALOGUE_DB,
  MISSION_ASSISTANT_TIPS,
  VEHICLE_VOICE_ALERTS,
  type MoonBatch25State,
} from "@moon-paati/game-core";

interface MoonAiAssistantModalProps {
  open: boolean;
  state: MoonBatch25State;
  onPlayAlienAudio: (id: string) => void;
  onPlayVehicleAlert: (id: string) => void;
  onQueryAiNpc: (topic: "weather" | "equipment" | "canon") => void;
  onSelectAssistantTip: (id: string) => void;
  onResolveDbRecord: (id: string) => void;
  onClose: () => void;
}

type Batch25Tab = "alien" | "vehicle" | "ai" | "db";

export function MoonAiAssistantModal({
  open,
  state,
  onPlayAlienAudio,
  onPlayVehicleAlert,
  onQueryAiNpc,
  onSelectAssistantTip,
  onResolveDbRecord,
  onClose,
}: MoonAiAssistantModalProps) {
  const [tab, setTab] = useState<Batch25Tab>("alien");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-ai-assistant-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#C084FC]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#C084FC]">
              Alien Audio, AI NPC &amp; Dialogue DB (Phases 121–125)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              DB Playbacks: {state.dbPlaybackCount} • Non-intrusive Assistant Active
            </p>
          </div>
          <button
            type="button"
            aria-label="Close AI & Dialogue DB"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "alien", label: "Alien Audio" },
              { id: "vehicle", label: "Vehicle Voice" },
              { id: "ai", label: "AI & Assist" },
              { id: "db", label: "Dialogue DB" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#C084FC] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "alien" && (
            <div className="space-y-2">
              {ALIEN_AUDIO_PATTERNS.map((al) => (
                <div
                  key={al.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-purple-200 flex items-center gap-1.5">
                      <Waves className="w-3.5 h-3.5" /> {al.species} ({al.carrierHz} Hz)
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{al.pattern}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayAlienAudio(al.id)}
                    className="px-3 py-1.5 rounded-lg bg-purple-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                  >
                    {state.lastAlienAudioId === al.id ? "Played ✓" : "Emit"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "vehicle" && (
            <div className="space-y-2">
              {VEHICLE_VOICE_ALERTS.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-sky-200 flex items-center gap-1.5">
                      <Car className="w-3.5 h-3.5" /> {v.system}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{v.message}&rdquo;</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPlayVehicleAlert(v.id)}
                    className="px-3 py-1.5 rounded-lg bg-sky-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    {state.lastVehicleAlertId === v.id ? "Alerted ✓" : "Test"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "ai" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 space-y-2">
                <div className="font-bold text-teal-200 flex items-center gap-1.5">
                  <Bot className="w-3.5 h-3.5" /> Canon-Safe AI NPC Dialogue (Phase 123)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["weather", "equipment", "canon"] as const).map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onQueryAiNpc(topic)}
                      className="py-1.5 rounded-lg bg-teal-400/20 border border-teal-400/40 text-teal-200 text-[10px] font-bold uppercase cursor-pointer"
                    >
                      Ask {topic}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] text-[#F4EFE6]/90 italic">{state.aiNpcReply}</div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> Mission Assistant (Phase 124)
                </div>
                {MISSION_ASSISTANT_TIPS.map((tip) => (
                  <button
                    key={tip.id}
                    type="button"
                    onClick={() => onSelectAssistantTip(tip.id)}
                    className={`w-full p-2.5 rounded-xl border text-left cursor-pointer ${
                      state.activeAssistantTipId === tip.id
                        ? "bg-amber-500/20 border-amber-400 text-white"
                        : "bg-[#111726] border-white/10 text-[#BDD6E6]"
                    }`}
                  >
                    <div className="font-bold">{tip.topic}</div>
                    <div className="text-[10px] opacity-80">{tip.guidance}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "db" && (
            <div className="space-y-2">
              {CENTRAL_DIALOGUE_DB.map((rec) => (
                <div
                  key={rec.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5" /> [{rec.priority}] {rec.localeKey}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Cached: {rec.cached ? "Yes" : "Fallback"} • &ldquo;{rec.fallbackText}&rdquo;
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onResolveDbRecord(rec.id)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    Dispatch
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
