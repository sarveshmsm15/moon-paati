"use client";

import React, { useState } from "react";
import { Award, FlaskConical, Globe, Shield, Users, X } from "lucide-react";
import {
  COMMUNITY_CHALLENGES,
  COOP_EXPEDITION_BLUEPRINTS,
  GLOBAL_MILESTONES,
  scaleBossShield,
  SCIENCE_EVENTS,
  SHARED_BOSS_TEMPLATES,
  type MoonBatch36State,
} from "@moon-paati/game-core";

interface MoonCommunityEventsModalProps {
  open: boolean;
  state: MoonBatch36State;
  onLaunchExpedition: (id: string) => void;
  onSetSquadSize: (size: number) => void;
  onEngageBoss: (id: string) => void;
  onContributeChallenge: (id: string, amount: number) => void;
  onClaimMilestone: (id: string) => void;
  onCompleteScienceEvent: (id: string) => void;
  onClose: () => void;
}

type Batch36Tab = "coop" | "boss" | "challenges" | "milestones" | "science";

export function MoonCommunityEventsModal({
  open,
  state,
  onLaunchExpedition,
  onSetSquadSize,
  onEngageBoss,
  onContributeChallenge,
  onClaimMilestone,
  onCompleteScienceEvent,
  onClose,
}: MoonCommunityEventsModalProps) {
  const [tab, setTab] = useState<Batch36Tab>("coop");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-community-events-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#06B6D4]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#22D3EE]">
              Expeditions, Community &amp; Science Events (Phases 176–180)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Live Multiplayer: COMING SOON • Solo-Ready Architecture Active
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Community & Science"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "coop", label: "Co-op Arch" },
              { id: "boss", label: "Boss Scale" },
              { id: "challenges", label: "Challenges" },
              { id: "milestones", label: "Milestones" },
              { id: "science", label: "Science" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#06B6D4] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "coop" &&
            COOP_EXPEDITION_BLUEPRINTS.map((bp) => {
              const launched = state.launchedExpeditionIds.includes(bp.id);
              return (
                <div
                  key={bp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-cyan-400" /> {bp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Roles: {bp.roles.join(", ")} • {bp.soloFallbackNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={launched}
                    onClick={() => onLaunchExpedition(bp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      launched ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {launched ? "Deployed ✓" : "Deploy Solo"}
                  </button>
                </div>
              );
            })}

          {tab === "boss" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-rose-400/25 flex items-center justify-between">
                <span className="text-[11px] font-mono text-rose-200">
                  Simulated Squad Scale: {state.bossSquadSize}P
                </span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4].map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onSetSquadSize(sz)}
                      className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                        state.bossSquadSize === sz ? "bg-rose-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                      }`}
                    >
                      {sz}P
                    </button>
                  ))}
                </div>
              </div>
              {SHARED_BOSS_TEMPLATES.map((boss) => {
                const engaged = state.engagedBossIds.includes(boss.id);
                const scaled = scaleBossShield(boss, state.bossSquadSize);
                return (
                  <div
                    key={boss.id}
                    className="p-3 rounded-xl bg-[#111726] border border-rose-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-rose-400" /> {boss.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Scaled Shield: {scaled} • {boss.mechanic}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={engaged}
                      onClick={() => onEngageBoss(boss.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        engaged ? "bg-emerald-500/20 text-emerald-300" : "bg-rose-400 text-black"
                      }`}
                    >
                      {engaged ? "Cleared ✓" : "Engage"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "challenges" &&
            COMMUNITY_CHALLENGES.map((ch) => {
              const cur = state.challengeProgress[ch.id] ?? 0;
              return (
                <div
                  key={ch.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5 text-amber-400" /> {ch.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Progress: {cur}/{ch.targetUnits} {ch.unitLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onContributeChallenge(ch.id, 10)}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Log +10
                  </button>
                </div>
              );
            })}

          {tab === "milestones" &&
            GLOBAL_MILESTONES.map((m) => {
              const claimed = state.claimedMilestoneIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-sky-400" /> {m.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{m.requirement}</div>
                  </div>
                  <button
                    type="button"
                    disabled={claimed}
                    onClick={() => onClaimMilestone(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      claimed ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {claimed ? "Recorded ✓" : "Record"}
                  </button>
                </div>
              );
            })}

          {tab === "science" &&
            SCIENCE_EVENTS.map((ev) => {
              const done = state.completedScienceEventIds.includes(ev.id);
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-emerald-400" /> {ev.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {ev.experiment} • {ev.rewardLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteScienceEvent(ev.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {done ? "Completed ✓" : "Run Event"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
