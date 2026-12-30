"use client";

import React, { useState } from "react";
import { Award, ClipboardCheck, FlaskConical, GitBranch, Users, X } from "lucide-react";
import {
  ASTRONAUT_TRAINING_MODULES,
  CHARACTER_CAMPAIGNS,
  GAUTHAM_OPS_TASKS,
  MITU_RESEARCH_PROJECTS,
  STORY_DECISIONS,
  type MoonBatch16State,
} from "@moon-paati/game-core";

interface MoonStoryCampaignModalProps {
  open: boolean;
  state: MoonBatch16State;
  onDecide: (decisionId: string, choice: "A" | "B") => void;
  onCompleteCampaign: (id: string) => void;
  onCompleteTraining: (id: string) => void;
  onCompleteMituProject: (id: string) => void;
  onCompleteGauthamTask: (id: string) => void;
  onClose: () => void;
}

type Batch16Tab = "decisions" | "campaigns" | "training" | "mitugautham";

export function MoonStoryCampaignModal({
  open,
  state,
  onDecide,
  onCompleteCampaign,
  onCompleteTraining,
  onCompleteMituProject,
  onCompleteGauthamTask,
  onClose,
}: MoonStoryCampaignModalProps) {
  const [tab, setTab] = useState<Batch16Tab>("decisions");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-story-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#EC4899]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F472B6]">
              Story Decisions &amp; Crew Campaigns (Phases 076–080)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Story XP: {state.storyXp} • Canon: Rex, Dr. Mitu, Gautham &amp; LOSH
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Story & Campaigns"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "decisions", label: "Decisions" },
              { id: "campaigns", label: "Campaigns" },
              { id: "training", label: "Training" },
              { id: "mitugautham", label: "Mitu & Gau" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#EC4899] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "decisions" && (
            <div className="space-y-2.5">
              {STORY_DECISIONS.map((dec) => {
                const chosen = state.decisionChoices[dec.id];
                return (
                  <div
                    key={dec.id}
                    className="p-3 rounded-xl bg-[#111726] border border-pink-400/30 space-y-2"
                  >
                    <div className="font-bold text-pink-200 flex items-center gap-1.5">
                      <GitBranch className="w-3.5 h-3.5" /> {dec.title}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {(["A", "B"] as const).map((opt) => {
                        const info = opt === "A" ? dec.optionA : dec.optionB;
                        const active = chosen === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => onDecide(dec.id, opt)}
                            className={`p-2 rounded-lg text-left border cursor-pointer ${
                              active
                                ? "bg-pink-500/25 border-pink-400 text-white"
                                : "bg-black/30 border-white/10 text-[#BDD6E6]"
                            }`}
                          >
                            <div className="font-bold text-[11px]">{info.label}</div>
                            <div className="text-[10px] opacity-80">{info.consequence}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "campaigns" && (
            <div className="space-y-2">
              {CHARACTER_CAMPAIGNS.map((c) => {
                const done = state.completedCampaignIds.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" /> {c.character}: {c.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {c.objective} • Reward: {c.reward}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteCampaign(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Complete ✓" : "Complete"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "training" && (
            <div className="space-y-2">
              {ASTRONAUT_TRAINING_MODULES.map((m) => {
                const done = state.completedTrainingIds.includes(m.id);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5" /> {m.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{m.focus}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteTraining(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Certified ✓" : "Certify"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "mitugautham" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                  <FlaskConical className="w-3.5 h-3.5" /> Dr. Mitu&apos;s Scientific Journey (Phase 079)
                </div>
                {MITU_RESEARCH_PROJECTS.map((p) => {
                  const done = state.completedMituProjectIds.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{p.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">+{p.scienceYield} Science</div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onCompleteMituProject(p.id)}
                        className="px-3 py-1.5 rounded-lg bg-teal-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Published ✓" : "Assist"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <ClipboardCheck className="w-3.5 h-3.5" /> Gautham&apos;s Operations Campaign (Phase 080)
                </div>
                {GAUTHAM_OPS_TASKS.map((t) => {
                  const done = state.completedGauthamOpsIds.includes(t.id);
                  return (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{t.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{t.logisticsBoost}</div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => onCompleteGauthamTask(t.id)}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Synced ✓" : "Execute"}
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
