"use client";

import React, { useState } from "react";
import { CalendarDays, Eye, MessageSquarePlus, Puzzle, Users, X } from "lucide-react";
import {
  COMMUNITY_CALENDAR_EVENTS,
  COOP_PUZZLES,
  FRIEND_COMPARISON_PRESETS,
  SPECTATOR_CAMERAS,
  type MoonBatch40State,
  type PrivacyLevel,
} from "@moon-paati/game-core";

interface MoonSocialCalendarModalProps {
  open: boolean;
  state: MoonBatch40State;
  onSetPrivacy: (level: PrivacyLevel) => void;
  onSetSpectatorCam: (camId: string | null) => void;
  onSubmitSuggestion: (title: string, region: string) => void;
  onSolvePuzzle: (id: string) => void;
  onToggleReminder: (id: string) => void;
  onClose: () => void;
}

type Batch40Tab = "friends" | "spectator" | "suggestions" | "puzzles" | "calendar";

export function MoonSocialCalendarModal({
  open,
  state,
  onSetPrivacy,
  onSetSpectatorCam,
  onSubmitSuggestion,
  onSolvePuzzle,
  onToggleReminder,
  onClose,
}: MoonSocialCalendarModalProps) {
  const [tab, setTab] = useState<Batch40Tab>("friends");
  const [suggestionTitle, setSuggestionTitle] = useState("");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-social-calendar-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Social Prep, Puzzles &amp; Calendar (Phases 196–200)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Privacy: {state.privacyLevel.toUpperCase()} • Puzzles: {state.solvedPuzzleIds.length}/
              {COOP_PUZZLES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Social & Calendar"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "friends", label: "Friends" },
              { id: "spectator", label: "Spectator" },
              { id: "suggestions", label: "Suggest" },
              { id: "puzzles", label: "Puzzles" },
              { id: "calendar", label: "Calendar" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "friends" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-sky-300">Share Scope</span>
                <div className="flex gap-1">
                  {(["private", "friends", "public"] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onSetPrivacy(lvl)}
                      className={`px-2 py-1 rounded text-[10px] font-bold uppercase cursor-pointer ${
                        state.privacyLevel === lvl ? "bg-sky-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
              {FRIEND_COMPARISON_PRESETS.map((f) => (
                <div
                  key={f.id}
                  className="p-3 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                >
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-sky-400" /> {f.callsign}
                  </div>
                  <div className="text-[10px] font-mono text-[#BDD6E6]">
                    {f.badgesCount} Badges • {f.discoveriesCount} Discoveries
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "spectator" &&
            SPECTATOR_CAMERAS.map((cam) => {
              const active = state.activeSpectatorCamId === cam.id;
              return (
                <div
                  key={cam.id}
                  className="p-3 rounded-xl bg-[#111726] border border-rose-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-rose-400" /> {cam.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Feed: {cam.targetEvent}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetSpectatorCam(active ? null : cam.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-rose-400 text-black" : "bg-white/10 text-[#BDD6E6]"
                    }`}
                  >
                    {active ? "Previewing ✓" : "Preview"}
                  </button>
                </div>
              );
            })}

          {tab === "suggestions" && (
            <div className="space-y-2.5">
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={suggestionTitle}
                  onChange={(e) => setSuggestionTitle(e.target.value)}
                  placeholder="Propose community mission..."
                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    onSubmitSuggestion(suggestionTitle || "Polar Relay Inspection", "Lunar Polar Base");
                    setSuggestionTitle("");
                  }}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer flex items-center gap-1"
                >
                  <MessageSquarePlus className="w-3.5 h-3.5" /> Submit
                </button>
              </div>
              {state.suggestions.map((s) => (
                <div
                  key={s.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-white">{s.title}</div>
                    <div className="text-[10px] text-[#BDD6E6]/70">{s.region}</div>
                  </div>
                  <span className="text-[10px] font-mono text-amber-300">{s.moderationStatus}</span>
                </div>
              ))}
            </div>
          )}

          {tab === "puzzles" &&
            COOP_PUZZLES.map((pz) => {
              const solved = state.solvedPuzzleIds.includes(pz.id);
              return (
                <div
                  key={pz.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Puzzle className="w-3.5 h-3.5 text-emerald-400" /> {pz.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Solo: {pz.soloMode} • Co-op: {pz.coopMode}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={solved}
                    onClick={() => onSolvePuzzle(pz.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      solved ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {solved ? "Solved ✓" : "Solve Solo"}
                  </button>
                </div>
              );
            })}

          {tab === "calendar" &&
            COMMUNITY_CALENDAR_EVENTS.map((ev) => {
              const saved = state.bookmarkedCalendarIds.includes(ev.id);
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <CalendarDays className="w-3.5 h-3.5 text-cyan-400" /> {ev.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {ev.windowLabel} • {ev.kind}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleReminder(ev.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      saved ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {saved ? "Saved ✓" : "Bookmark"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
