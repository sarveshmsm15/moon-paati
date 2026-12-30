"use client";

import React, { useState } from "react";
import { Building2, FlaskConical, LifeBuoy, Timer, Trophy, X } from "lucide-react";
import {
  COOP_BASE_BLUEPRINTS,
  SHARED_RESEARCH_PROJECTS,
  SPEEDRUN_CHALLENGES,
  TEAM_RESCUE_TEMPLATES,
  type MoonBatch38State,
} from "@moon-paati/game-core";

interface MoonCoopSpeedrunModalProps {
  open: boolean;
  state: MoonBatch38State;
  onContributeResearch: (id: string, amount: number) => void;
  onBuildCoopStage: (id: string) => void;
  onCompleteTeamRescue: (id: string) => void;
  onRecordSpeedrun: (id: string, timeSec: number) => void;
  onClose: () => void;
}

type Batch38Tab = "research" | "build" | "rescue" | "leaderboard" | "speedrun";

export function MoonCoopSpeedrunModal({
  open,
  state,
  onContributeResearch,
  onBuildCoopStage,
  onCompleteTeamRescue,
  onRecordSpeedrun,
  onClose,
}: MoonCoopSpeedrunModalProps) {
  const [tab, setTab] = useState<Batch38Tab>("research");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-coop-speedrun-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#34D399]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              Shared Ops, Records &amp; Speedruns (Phases 186–190)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Fair-Play Records (No Paid Boosts) • Solo-Compatible Templates
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Shared Ops & Speedrun"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "research", label: "Research" },
              { id: "build", label: "Co-op Build" },
              { id: "rescue", label: "Team Rescue" },
              { id: "leaderboard", label: "Records" },
              { id: "speedrun", label: "Speedrun" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#34D399] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "research" &&
            SHARED_RESEARCH_PROJECTS.map((p) => {
              const cur = state.researchProgress[p.id] ?? 0;
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> {p.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Samples: {cur}/{p.targetSamples}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onContributeResearch(p.id, 5)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Log +5
                  </button>
                </div>
              );
            })}

          {tab === "build" &&
            COOP_BASE_BLUEPRINTS.map((bp) => {
              const stage = state.coopBuildStages[bp.id] ?? 0;
              const done = stage >= bp.totalStages;
              return (
                <div
                  key={bp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-sky-400" /> {bp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Stage: {stage}/{bp.totalStages}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onBuildCoopStage(bp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {done ? "Complete ✓" : "Build Stage"}
                  </button>
                </div>
              );
            })}

          {tab === "rescue" &&
            TEAM_RESCUE_TEMPLATES.map((r) => {
              const cleared = state.completedTeamRescueIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <LifeBuoy className="w-3.5 h-3.5 text-amber-400" /> {r.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Solo Support: {r.soloSupport}</div>
                  </div>
                  <button
                    type="button"
                    disabled={cleared}
                    onClick={() => onCompleteTeamRescue(r.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      cleared ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {cleared ? "Rescued ✓" : "Launch Rescue"}
                  </button>
                </div>
              );
            })}

          {tab === "leaderboard" &&
            state.leaderboardRecords.map((rec) => (
              <div
                key={rec.id}
                className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5 text-yellow-400" /> {rec.category}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    {rec.pilotName} • Skill-Only Verified
                  </div>
                </div>
                <span className="font-mono font-bold text-yellow-300">{rec.scoreLabel}</span>
              </div>
            ))}

          {tab === "speedrun" &&
            SPEEDRUN_CHALLENGES.map((sc) => {
              const best = state.speedrunBestTimes[sc.id];
              return (
                <div
                  key={sc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Timer className="w-3.5 h-3.5 text-cyan-400" /> {sc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {sc.startCondition} • Gold: {sc.goldTimeSec}s • Best: {best ? `${best}s` : "--"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordSpeedrun(sc.id, sc.goldTimeSec - 3.5)}
                    className="px-2.5 py-1.5 rounded-lg bg-cyan-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Log Run
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
