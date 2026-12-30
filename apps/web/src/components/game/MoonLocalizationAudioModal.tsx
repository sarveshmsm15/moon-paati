"use client";

import React, { useState } from "react";
import { Activity, Captions, Languages, MessageSquare, Smile, X } from "lucide-react";
import {
  LOCALIZED_DIALOGUE_BANK,
  REX_CONTEXTUAL_REACTIONS,
  getLocalizedText,
  type ContextualReactionDef,
  type ExertionLevel,
  type MoonBatch22State,
  type SubtitleSizePreset,
  type SupportedDialogueLang,
} from "@moon-paati/game-core";

interface MoonLocalizationAudioModalProps {
  open: boolean;
  state: MoonBatch22State;
  onChangeLanguage: (lang: SupportedDialogueLang) => void;
  onToggleSubtitles: () => void;
  onChangeSubtitleSize: (size: SubtitleSizePreset) => void;
  onToggleLipSync: () => void;
  onTriggerReaction: (trigger: ContextualReactionDef["trigger"]) => void;
  onChangeExertion: (lvl: ExertionLevel) => void;
  onClose: () => void;
}

type Batch22Tab = "subtitles" | "reactions" | "breathing";

export function MoonLocalizationAudioModal({
  open,
  state,
  onChangeLanguage,
  onToggleSubtitles,
  onChangeSubtitleSize,
  onToggleLipSync,
  onTriggerReaction,
  onChangeExertion,
  onClose,
}: MoonLocalizationAudioModalProps) {
  const [tab, setTab] = useState<Batch22Tab>("subtitles");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-localization-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#2DD4BF]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#2DD4BF]">
              Subtitles, Localisation &amp; Suit Audio (Phases 106–110)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Lang: {state.language.toUpperCase()} • Subtitles: {state.subtitlesEnabled ? state.subtitleSize : "OFF"} •
              Breathing: {state.exertionLevel}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Subtitles & Audio"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "subtitles", label: "Lang & Subtitles" },
              { id: "reactions", label: "Rex Reactions" },
              { id: "breathing", label: "LipSync & Suit" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#2DD4BF] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "subtitles" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 space-y-2">
                <div className="font-bold text-teal-200 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5" /> Regional Language (Phase 106)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "en", label: "English" },
                      { id: "ta", label: "தமிழ் (Tamil)" },
                      { id: "hi", label: "हिन्दी (Hindi)" },
                    ] as const
                  ).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => onChangeLanguage(l.id)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.language === l.id
                          ? "bg-[#2DD4BF] text-black"
                          : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sky-200 flex items-center gap-1.5">
                    <Captions className="w-3.5 h-3.5" /> Subtitle Settings (Phase 107)
                  </span>
                  <button
                    type="button"
                    onClick={onToggleSubtitles}
                    className="px-2.5 py-1 rounded bg-sky-400/20 border border-sky-400/40 text-sky-200 text-[10px] font-bold uppercase cursor-pointer"
                  >
                    {state.subtitlesEnabled ? "Subtitles: ON" : "Subtitles: OFF"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Standard", "Large", "High Contrast"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onChangeSubtitleSize(sz)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.subtitleSize === sz
                          ? "bg-sky-400 text-black"
                          : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {state.subtitlesEnabled && (
                <div className="space-y-1.5">
                  {LOCALIZED_DIALOGUE_BANK.map((entry) => (
                    <div
                      key={entry.id}
                      className={`p-2.5 rounded-xl border ${
                        state.subtitleSize === "High Contrast"
                          ? "bg-black border-yellow-400 text-yellow-200"
                          : "bg-[#111726] border-white/15 text-[#F4EFE6]"
                      } ${state.subtitleSize === "Large" ? "text-sm" : "text-[11px]"}`}
                    >
                      <span className="font-bold text-[#2DD4BF]">{entry.speaker}: </span>
                      <span>{getLocalizedText(entry.id, state.language)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "reactions" && (
            <div className="space-y-2">
              <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" /> Contextual Rex Reactions (Phase 109)
              </div>
              {REX_CONTEXTUAL_REACTIONS.map((r) => (
                <div
                  key={r.trigger}
                  className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-amber-200">{r.trigger}</div>
                    <div className="text-[10px] text-[#BDD6E6]/80 italic">&ldquo;{r.line}&rdquo;</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onTriggerReaction(r.trigger)}
                    className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
                  >
                    Trigger
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "breathing" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between">
                <div>
                  <div className="font-bold text-purple-200 flex items-center gap-1.5">
                    <Smile className="w-3.5 h-3.5" /> Dialogue Lip Sync (Phase 108)
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Synchronised viseme cadence + procedural fallback
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onToggleLipSync}
                  className="px-3 py-1.5 rounded-lg bg-purple-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  {state.lipSyncActive ? "Active ✓" : "Enable"}
                </button>
              </div>

              <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 space-y-2">
                <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5" /> Spacesuit Breathing &amp; Exertion (Phase 110)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(["Resting", "Jogging", "Low-O2 Exertion"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onChangeExertion(lvl)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.exertionLevel === lvl
                          ? "bg-emerald-400 text-black"
                          : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {lvl}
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
