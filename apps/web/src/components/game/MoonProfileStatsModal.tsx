"use client";

import React, { useState } from "react";
import { Award, BarChart3, Calendar, Sparkles, UserCheck, X } from "lucide-react";
import {
  ACHIEVEMENT_BADGES,
  PROFILE_EMBLEM_COLORS,
  SEASONAL_EVENTS,
  WEEKLY_CHALLENGES,
  type ExpeditionStats,
  type MoonBatch39State,
} from "@moon-paati/game-core";

interface MoonProfileStatsModalProps {
  open: boolean;
  state: MoonBatch39State;
  onCompleteWeekly: (id: string) => void;
  onReplaySeasonal: (id: string) => void;
  onUpdateProfile: (callsign: string, title: string, emblemHex: string) => void;
  onUnlockBadge: (id: string) => void;
  onRecordStat: (key: keyof ExpeditionStats, delta: number) => void;
  onClose: () => void;
}

type Batch39Tab = "weekly" | "seasonal" | "profile" | "badges" | "stats";

export function MoonProfileStatsModal({
  open,
  state,
  onCompleteWeekly,
  onReplaySeasonal,
  onUpdateProfile,
  onUnlockBadge,
  onRecordStat,
  onClose,
}: MoonProfileStatsModalProps) {
  const [tab, setTab] = useState<Batch39Tab>("weekly");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-profile-stats-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#6366F1]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#818CF8]">
              Profile, Badges &amp; Seasonal Archive (Phases 191–195)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              {state.profileCallsign} • Badges: {state.unlockedBadgeIds.length}/{ACHIEVEMENT_BADGES.length} •{" "}
              {state.stats.distanceKm} km
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Profile & Stats"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "weekly", label: "Weekly" },
              { id: "seasonal", label: "Seasonal" },
              { id: "profile", label: "Profile" },
              { id: "badges", label: "Badges" },
              { id: "stats", label: "Stats" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "weekly" &&
            WEEKLY_CHALLENGES.map((wc) => {
              const done = state.completedWeeklyIds.includes(wc.id);
              return (
                <div
                  key={wc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-indigo-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-400" /> {wc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Title Reward: {wc.rewardTitle} • No Forced Daily Login
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteWeekly(wc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-indigo-400 text-black"
                    }`}
                  >
                    {done ? "Completed ✓" : "Complete"}
                  </button>
                </div>
              );
            })}

          {tab === "seasonal" &&
            SEASONAL_EVENTS.map((ev) => {
              const replayed = state.replayedSeasonalIds.includes(ev.id);
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" /> {ev.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{ev.season} • Replayable Archive</div>
                  </div>
                  <button
                    type="button"
                    disabled={replayed}
                    onClick={() => onReplaySeasonal(ev.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      replayed ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {replayed ? "Archived ✓" : "Replay"}
                  </button>
                </div>
              );
            })}

          {tab === "profile" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-amber-400" /> {state.profileCallsign} ({state.profileTitle})
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {PROFILE_EMBLEM_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => onUpdateProfile(state.profileCallsign, "Polar Pathfinder", c.hex)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                      state.profileEmblemHex === c.hex
                        ? "border-amber-400 bg-amber-400/20 text-white"
                        : "border-white/10 bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "badges" &&
            ACHIEVEMENT_BADGES.map((b) => {
              const unlocked = state.unlockedBadgeIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-yellow-400" /> {b.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{b.category}</div>
                  </div>
                  <button
                    type="button"
                    disabled={unlocked}
                    onClick={() => onUnlockBadge(b.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      unlocked ? "bg-emerald-500/20 text-emerald-300" : "bg-yellow-400 text-black"
                    }`}
                  >
                    {unlocked ? "Earned ✓" : "Unlock"}
                  </button>
                </div>
              );
            })}

          {tab === "stats" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 space-y-2">
              <div className="font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400" /> Expedition Logbook
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-[#BDD6E6]">
                <div>Distance: {state.stats.distanceKm} km</div>
                <div>Discoveries: {state.stats.discoveriesCount}</div>
                <div>Missions: {state.stats.missionsCompleted}</div>
                <div>Rover: {state.stats.roverKm} km</div>
                <div>Flights: {state.stats.spacecraftFlights}</div>
              </div>
              <button
                type="button"
                onClick={() => onRecordStat("distanceKm", 2.5)}
                className="px-2.5 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                Log +2.5 km Patrol
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
