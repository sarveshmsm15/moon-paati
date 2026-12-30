"use client";

import React, { useState } from "react";
import { AlertCircle, Clock, Radio, ShieldAlert, Users, X } from "lucide-react";
import {
  COMBAT_VOICE_CUES,
  EMERGENCY_BROADCASTS,
  MITU_RADIO_TRANSMISSIONS,
  NPC_DAILY_SCHEDULES,
  getDynamicNpcLine,
  type MoonBatch23State,
  type RoutinePeriod,
} from "@moon-paati/game-core";

interface MoonRadioRoutinesModalProps {
  open: boolean;
  state: MoonBatch23State;
  onTriggerCombatCue: (id: string) => void;
  onTuneRadio: (id: string) => void;
  onBroadcastEmergency: (id: string) => void;
  onChangePeriod: (p: RoutinePeriod) => void;
  onClose: () => void;
}

type Batch23Tab = "combat" | "radio" | "emergency" | "routines";

export function MoonRadioRoutinesModal({
  open,
  state,
  onTriggerCombatCue,
  onTuneRadio,
  onBroadcastEmergency,
  onChangePeriod,
  onClose,
}: MoonRadioRoutinesModalProps) {
  const [tab, setTab] = useState<Batch23Tab>("combat");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-radio-routines-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Radio Network &amp; NPC Routines (Phases 111–115)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Comms Log: {state.commsCount} • Schedule: {state.routinePeriod}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Radio & Routines"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "combat", label: "Combat Cue" },
              { id: "radio", label: "Mitu Radio" },
              { id: "emergency", label: "Emergency" },
              { id: "routines", label: "Routines" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#F59E0B] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "combat" && (
            <div className="space-y-2">
              {COMBAT_VOICE_CUES.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-[#111726] border border-red-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-red-200 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" /> {c.category}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{c.line}&rdquo;</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTriggerCombatCue(c.id)}
                    className="px-3 py-1.5 rounded-lg bg-red-500 text-white text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    {state.lastCombatCueId === c.id ? "Played ✓" : "Play"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "radio" && (
            <div className="space-y-2">
              {MITU_RADIO_TRANSMISSIONS.map((r) => (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-teal-200 flex items-center gap-1.5">
                      <Radio className="w-3.5 h-3.5" /> {r.title} ({r.signalStrengthPct}%)
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{r.line}&rdquo;</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTuneRadio(r.id)}
                    className="px-3 py-1.5 rounded-lg bg-teal-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    {state.activeRadioId === r.id ? "Tuned ✓" : "Tune"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "emergency" && (
            <div className="space-y-2">
              {EMERGENCY_BROADCASTS.map((b) => (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-amber-200 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> [{b.code}] {b.sector}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/80">{b.message}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBroadcastEmergency(b.id)}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    {state.activeBroadcastId === b.id ? "Active ✓" : "Broadcast"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "routines" && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5">
                {(["Morning", "Afternoon", "Night"] as const).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => onChangePeriod(p)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.routinePeriod === p
                        ? "bg-[#F59E0B] text-black"
                        : "bg-[#111726] text-[#BDD6E6]"
                    }`}
                  >
                    <Clock className="w-3 h-3 inline mr-1" />
                    {p}
                  </button>
                ))}
              </div>
              <div className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/25 text-[10px] text-sky-200 italic">
                {getDynamicNpcLine("Observatory", state.routinePeriod)}
              </div>
              <div className="space-y-1.5">
                {NPC_DAILY_SCHEDULES.map((s) => (
                  <div
                    key={s.npcName}
                    className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                  >
                    <span className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-amber-300" /> {s.npcName}
                    </span>
                    <span className="text-[10px] text-amber-200">{s[state.routinePeriod]}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
