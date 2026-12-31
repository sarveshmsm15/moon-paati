"use client";

import React, { useState } from "react";
import { BookMarked, Compass, Landmark, Sparkles, Telescope, X } from "lucide-react";
import {
  COMPLETE_MUSEUM_HALLS,
  ENVIRONMENTAL_MYSTERIES,
  JOURNAL_CATALOG_ENTRIES,
  RARE_ALIEN_SPECIES,
  SEASONAL_WORLD_EVENTS,
  type MoonBatch49State,
} from "@moon-paati/game-core";

interface MoonJournalMuseumModalProps {
  open: boolean;
  state: MoonBatch49State;
  onJoinEvent: (id: string) => void;
  onInvestigateMystery: (id: string) => void;
  onCatalogAlien: (id: string) => void;
  onRecordJournal: (id: string) => void;
  onCurateHall: (id: string) => void;
  onClose: () => void;
}

type Batch49Tab = "seasonal" | "mysteries" | "aliens" | "journal" | "museum";

export function MoonJournalMuseumModal({
  open,
  state,
  onJoinEvent,
  onInvestigateMystery,
  onCatalogAlien,
  onRecordJournal,
  onCurateHall,
  onClose,
}: MoonJournalMuseumModalProps) {
  const [tab, setTab] = useState<Batch49Tab>("seasonal");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-journal-museum-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#22D3EE]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#22D3EE]">
              Journal, Rare Aliens &amp; Grand Museum (Phases 241–245)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Journal: {state.recordedJournalIds.length}/{JOURNAL_CATALOG_ENTRIES.length} • Museum Halls:{" "}
              {state.curatedHallIds.length}/{COMPLETE_MUSEUM_HALLS.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Journal & Museum"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "seasonal", label: "World Events" },
              { id: "mysteries", label: "Mysteries" },
              { id: "aliens", label: "Rare Aliens" },
              { id: "journal", label: "Journal" },
              { id: "museum", label: "Grand Museum" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#22D3EE] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "seasonal" &&
            SEASONAL_WORLD_EVENTS.map((ev) => {
              const joined = state.joinedWorldEventIds.includes(ev.id);
              return (
                <div
                  key={ev.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> {ev.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {ev.condition} • Reward: {ev.fairReward}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={joined}
                    onClick={() => onJoinEvent(ev.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      joined ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {joined ? "Joined ✓" : "Participate"}
                  </button>
                </div>
              );
            })}

          {tab === "mysteries" &&
            ENVIRONMENTAL_MYSTERIES.map((m) => {
              const stage = state.mysteryStages[m.id] ?? 0;
              const done = stage >= m.maxStage;
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-purple-400" /> {m.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Stage {stage}/{m.maxStage} • {m.clueSummary}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onInvestigateMystery(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {done ? "Solved ✓" : "Investigate"}
                  </button>
                </div>
              );
            })}

          {tab === "aliens" &&
            RARE_ALIEN_SPECIES.map((al) => {
              const found = state.catalogedAlienIds.includes(al.id);
              return (
                <div
                  key={al.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Telescope className="w-3.5 h-3.5 text-emerald-400" /> {al.species}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {found ? al.scientificNote : al.behaviour}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={found}
                    onClick={() => onCatalogAlien(al.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      found ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {found ? "Cataloged ✓" : "Scan"}
                  </button>
                </div>
              );
            })}

          {tab === "journal" &&
            JOURNAL_CATALOG_ENTRIES.map((je) => {
              const recorded = state.recordedJournalIds.includes(je.id);
              return (
                <div
                  key={je.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <BookMarked className="w-3.5 h-3.5 text-amber-400" /> {je.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{je.category}</div>
                  </div>
                  <button
                    type="button"
                    disabled={recorded}
                    onClick={() => onRecordJournal(je.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      recorded ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {recorded ? "Logged ✓" : "Log"}
                  </button>
                </div>
              );
            })}

          {tab === "museum" &&
            COMPLETE_MUSEUM_HALLS.map((hall) => {
              const curated = state.curatedHallIds.includes(hall.id);
              return (
                <div
                  key={hall.id}
                  className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-yellow-400" /> {hall.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{hall.showcase}</div>
                  </div>
                  <button
                    type="button"
                    disabled={curated}
                    onClick={() => onCurateHall(hall.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      curated ? "bg-emerald-500/20 text-emerald-300" : "bg-yellow-400 text-black"
                    }`}
                  >
                    {curated ? "Open ✓" : "Curate"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
