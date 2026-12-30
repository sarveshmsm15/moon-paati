"use client";

import React, { useState } from "react";
import { Award, Heart, Smile, Sparkles, Users, X } from "lucide-react";
import {
  COMPANION_ASSIST_PROFILES,
  ENV_VOICE_REACTIONS,
  FACIAL_EXPRESSION_PRESETS,
  FRIENDSHIP_MISSIONS,
  RECOGNITION_GREETINGS,
  type FacialExpressionPreset,
  type MoonBatch24State,
  type RecognitionRank,
} from "@moon-paati/game-core";

interface MoonCompanionBondModalProps {
  open: boolean;
  state: MoonBatch24State;
  onSetRank: (r: RecognitionRank) => void;
  onSelectCompanion: (id: string) => void;
  onCompleteFriendship: (id: string) => void;
  onSetExpression: (e: FacialExpressionPreset) => void;
  onTriggerEnvVoice: (id: string) => void;
  onClose: () => void;
}

type Batch24Tab = "recognition" | "companions" | "friendship" | "expressions";

export function MoonCompanionBondModal({
  open,
  state,
  onSetRank,
  onSelectCompanion,
  onCompleteFriendship,
  onSetExpression,
  onTriggerEnvVoice,
  onClose,
}: MoonCompanionBondModalProps) {
  const [tab, setTab] = useState<Batch24Tab>("recognition");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-companion-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#A78BFA]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#C4B5FD]">
              Companions, Recognition &amp; Bonds (Phases 116–120)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Rank: {state.recognitionRank} • Expression: {state.expression} • Bond XP: {state.bondXp}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Companions & Bonds"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "recognition", label: "Recognition" },
              { id: "companions", label: "Companions" },
              { id: "friendship", label: "Friendship" },
              { id: "expressions", label: "Expr & Env" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#A78BFA] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "recognition" && (
            <div className="space-y-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> NPC Recognition Level (Phase 116)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["Newcomer", "Vanguard Explorer", "Lunar Hero"] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => onSetRank(r)}
                    className={`py-1.5 px-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                      state.recognitionRank === r
                        ? "bg-[#A78BFA] text-black"
                        : "bg-[#111726] text-[#BDD6E6]"
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 italic text-[11px] text-[#F4EFE6]">
                {RECOGNITION_GREETINGS[state.recognitionRank]}
              </div>
            </div>
          )}

          {tab === "companions" && (
            <div className="space-y-2">
              {COMPANION_ASSIST_PROFILES.map((c) => {
                const active = state.activeCompanionId === c.id;
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> {c.companionName}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{c.abilityName}</div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onSelectCompanion(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {active ? "Active ✓" : "Assign"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "friendship" && (
            <div className="space-y-2">
              {FRIENDSHIP_MISSIONS.map((m) => {
                const done = state.completedFriendshipIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#111726] border border-pink-400/30 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-pink-200 flex items-center gap-1.5">
                        <Heart className="w-3.5 h-3.5" /> {m.title} ({m.character})
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{m.storyNote}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteFriendship(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-pink-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                    >
                      {done ? "Bonded ✓" : "Begin"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "expressions" && (
            <div className="space-y-3">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                  <Smile className="w-3.5 h-3.5" /> Facial Expression System (Phase 119)
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {FACIAL_EXPRESSION_PRESETS.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => onSetExpression(ex)}
                      className={`py-1 px-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.expression === ex ? "bg-teal-400 text-black" : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" /> Environmental Voice Reactions (Phase 120)
                </div>
                {ENV_VOICE_REACTIONS.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-amber-200">{ev.condition}</div>
                      <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{ev.line}&rdquo;</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onTriggerEnvVoice(ev.id)}
                      className="px-2.5 py-1 rounded bg-amber-400 text-black text-[10px] font-bold uppercase shrink-0 cursor-pointer"
                    >
                      React
                    </button>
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
