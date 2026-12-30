"use client";

import React, { useState } from "react";
import { Compass, Mountain, Radio, Sparkles, X } from "lucide-react";
import {
  ABANDONED_LUNAR_STATIONS,
  BURIED_ALIEN_STRUCTURES,
  DEEP_LUNAR_CAVES,
  GIANT_LUNAR_CRATERS,
  LUNAR_BIOMES_5,
  type MoonExplorationBatch6State,
} from "@moon-paati/game-core";

interface MoonExplorationModalProps {
  open: boolean;
  state: MoonExplorationBatch6State;
  onExploreCave: (id: string) => void;
  onSurveyCrater: (id: string) => void;
  onRecoverLog: (id: string) => void;
  onAlignAlien: (id: string, code: string) => string | null;
  onSetWaypoint: (pos: [number, number, number], label: string) => void;
  onClose: () => void;
}

export function MoonExplorationModal({
  open,
  state,
  onExploreCave,
  onSurveyCrater,
  onRecoverLog,
  onAlignAlien,
  onSetWaypoint,
  onClose,
}: MoonExplorationModalProps) {
  const [tab, setTab] = useState<"biomes" | "caves" | "stations" | "alien">("biomes");
  const [runeCode, setRuneCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-exploration-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Lunar Deep Exploration (Phases 026–030)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Exploration XP: {state.explorationXp} • Caves: {state.exploredCaveIds.length}/{DEEP_LUNAR_CAVES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Lunar Exploration"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "biomes" as const, label: "Biomes", Icon: Compass },
            { id: "caves" as const, label: "Caves/Craters", Icon: Mountain },
            { id: "stations" as const, label: "Stations", Icon: Radio },
            { id: "alien" as const, label: "Alien Vault", Icon: Sparkles },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setTab(id); setErr(null); }}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[9px] font-display font-bold uppercase cursor-pointer ${
                tab === id ? "bg-[#38BDF8] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {err && (
            <div className="p-2 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 text-[11px]">{err}</div>
          )}

          {tab === "biomes" &&
            LUNAR_BIOMES_5.map((b) => (
              <div key={b.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white">{b.name}</div>
                  <div className="text-[10px] text-[#BDD6E6]/75">{b.rockComposition}</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onSetWaypoint(b.pos, b.name);
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  Navigate →
                </button>
              </div>
            ))}

          {tab === "caves" && (
            <>
              {DEEP_LUNAR_CAVES.map((c) => {
                const done = state.exploredCaveIds.includes(c.id);
                return (
                  <div key={c.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">{c.name} ({c.depthM}m)</div>
                      <div className="text-[10px] text-cyan-300">{c.discovery}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onExploreCave(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#38BDF8] text-black"
                      }`}
                    >
                      {done ? "Mapped ✓" : "Scan (+80)"}
                    </button>
                  </div>
                );
              })}
              {GIANT_LUNAR_CRATERS.map((cr) => {
                const done = state.surveyedCraterIds.includes(cr.id);
                return (
                  <div key={cr.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">{cr.name}</div>
                      <div className="text-[10px] text-amber-300">Resource: {cr.rareResource}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onSurveyCrater(cr.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#FBBF24] text-black"
                      }`}
                    >
                      {done ? "Surveyed ✓" : "Survey (+95)"}
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === "stations" &&
            ABANDONED_LUNAR_STATIONS.map((st) => {
              const done = state.recoveredLogIds.includes(st.id);
              return (
                <div key={st.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{st.name}</span>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onRecoverLog(st.id)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#38BDF8] text-black"
                      }`}
                    >
                      {done ? "Recovered ✓" : "Recover Log"}
                    </button>
                  </div>
                  {done && <p className="text-[10px] text-amber-200 italic">&ldquo;{st.logText}&rdquo;</p>}
                </div>
              );
            })}

          {tab === "alien" &&
            BURIED_ALIEN_STRUCTURES.map((al) => {
              const done = state.alignedAlienIds.includes(al.id);
              return (
                <div key={al.id} className="p-3 rounded-xl bg-[#111726] border border-purple-400/40 space-y-2">
                  <div className="font-bold text-purple-300">{al.name}</div>
                  {done ? (
                    <div className="p-2 rounded bg-[#22C55E]/15 text-[#4ADE80] text-[11px]">{al.loreReward}</div>
                  ) : (
                    <>
                      <p className="text-[10px] text-[#BDD6E6]/75">Enter Harmonic Rune Sequence (hint: MOON-7):</p>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={runeCode}
                          onChange={(e) => setRuneCode(e.target.value)}
                          placeholder="MOON-7"
                          className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                        />
                        <button
                          type="button"
                          onClick={() => setErr(onAlignAlien(al.id, runeCode))}
                          className="px-4 py-1.5 rounded-lg bg-purple-500 text-white text-[10px] font-extrabold uppercase cursor-pointer"
                        >
                          Align
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
