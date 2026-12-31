"use client";

import React, { useState } from "react";
import { Award, CalendarRange, Cpu, Globe2, Sparkles, X } from "lucide-react";
import {
  ALIEN_TECH_SETS,
  ASTRONAUT_36_RANKS,
  JOURNEY_36_MONTHS,
  LEGENDARY_COLLECTIONS,
  REGIONAL_36_DISCOVERIES,
  type MoonBatch46State,
} from "@moon-paati/game-core";

interface MoonEndgame36ModalProps {
  open: boolean;
  state: MoonBatch46State;
  onCompleteMonth: (month: number) => void;
  onAdvanceRank: () => void;
  onCollectRegional: (id: string) => void;
  onCollectLegendary: (id: string) => void;
  onUnlockAlienTech: (id: string) => void;
  onClose: () => void;
}

type Batch46Tab = "journey" | "ranks" | "regions" | "legendary" | "alien";

export function MoonEndgame36Modal({
  open,
  state,
  onCompleteMonth,
  onAdvanceRank,
  onCollectRegional,
  onCollectLegendary,
  onUnlockAlienTech,
  onClose,
}: MoonEndgame36ModalProps) {
  const [tab, setTab] = useState<Batch46Tab>("journey");

  if (!open) return null;

  const currentRankDef = ASTRONAUT_36_RANKS[state.unlockedMasteryRank - 1] ?? ASTRONAUT_36_RANKS[0];

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-endgame-36-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              36-Month Endgame &amp; Collections (Phases 226–230)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Months: {state.completedJourneyMonths.length}/36 • Rank: {state.unlockedMasteryRank}/36 • Regions:{" "}
              {state.discoveredRegionalIds.length}/36
            </p>
          </div>
          <button
            type="button"
            aria-label="Close 36-Month Endgame"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "journey", label: "36 Months" },
              { id: "ranks", label: "36 Ranks" },
              { id: "regions", label: "36 Regions" },
              { id: "legendary", label: "Legendary" },
              { id: "alien", label: "Alien Tech" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2 text-xs">
          {tab === "journey" &&
            JOURNEY_36_MONTHS.slice(0, 6).map((jm) => {
              const done = state.completedJourneyMonths.includes(jm.month);
              return (
                <div
                  key={jm.month}
                  className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <CalendarRange className="w-3.5 h-3.5 text-amber-400" /> {jm.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{jm.goal}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteMonth(jm.month)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {done ? "Complete ✓" : "Log Month"}
                  </button>
                </div>
              );
            })}

          {tab === "ranks" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-yellow-400" /> Rank {currentRankDef.rank}/36:{" "}
                {currentRankDef.title}
              </div>
              <div className="text-[10px] text-[#BDD6E6]/75">{currentRankDef.requirement}</div>
              <button
                type="button"
                disabled={state.unlockedMasteryRank >= 36}
                onClick={onAdvanceRank}
                className="px-3 py-1.5 rounded-lg bg-yellow-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
              >
                Promote Rank
              </button>
            </div>
          )}

          {tab === "regions" &&
            REGIONAL_36_DISCOVERIES.slice(0, 6).map((rd) => {
              const found = state.discoveredRegionalIds.includes(rd.id);
              return (
                <div
                  key={rd.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Globe2 className="w-3.5 h-3.5 text-emerald-400" /> {rd.regionName}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{rd.landmark}</div>
                  </div>
                  <button
                    type="button"
                    disabled={found}
                    onClick={() => onCollectRegional(rd.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      found ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {found ? "Discovered ✓" : "Survey"}
                  </button>
                </div>
              );
            })}

          {tab === "legendary" &&
            LEGENDARY_COLLECTIONS.map((lc) => {
              const collected = state.collectedLegendaryIds.includes(lc.id);
              return (
                <div
                  key={lc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-sky-400" /> {lc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{lc.challenge}</div>
                  </div>
                  <button
                    type="button"
                    disabled={collected}
                    onClick={() => onCollectLegendary(lc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      collected ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {collected ? "Collected ✓" : "Claim"}
                  </button>
                </div>
              );
            })}

          {tab === "alien" &&
            ALIEN_TECH_SETS.map((at) => {
              const unlocked = state.unlockedAlienTechIds.includes(at.id);
              return (
                <div
                  key={at.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-purple-400" /> {at.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{at.storyUnlock}</div>
                  </div>
                  <button
                    type="button"
                    disabled={unlocked}
                    onClick={() => onUnlockAlienTech(at.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      unlocked ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {unlocked ? "Unlocked ✓" : "Decode"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
