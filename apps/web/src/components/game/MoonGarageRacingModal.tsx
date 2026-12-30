"use client";

import React, { useState } from "react";
import { Flag, LifeBuoy, Paintbrush, Wrench, X } from "lucide-react";
import {
  GARAGE_UPGRADES,
  RACING_COMPETITIONS,
  SPACE_RESCUE_MISSIONS,
  VEHICLE_PAINT_PRESETS,
  type MoonBatch30State,
} from "@moon-paati/game-core";

interface MoonGarageRacingModalProps {
  open: boolean;
  state: MoonBatch30State;
  onSelectPaint: (hex: string) => void;
  onSelectUnderglow: (hex: string) => void;
  onInstallUpgrade: (id: string) => void;
  onCompleteRace: (id: string) => void;
  onCompleteRescue: (id: string) => void;
  onClose: () => void;
}

type Batch30Tab = "customise" | "garage" | "racing" | "rescue";

export function MoonGarageRacingModal({
  open,
  state,
  onSelectPaint,
  onSelectUnderglow,
  onInstallUpgrade,
  onCompleteRace,
  onCompleteRescue,
  onClose,
}: MoonGarageRacingModalProps) {
  const [tab, setTab] = useState<Batch30Tab>("customise");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-garage-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Garage, Racing &amp; Space Rescue (Phases 146–150)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Upgrades: {state.installedUpgradeIds.length}/{GARAGE_UPGRADES.length} • Rescued:{" "}
              {state.rescuedPassengersTotal} Crew
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Garage & Racing"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "customise", label: "Customise" },
              { id: "garage", label: "Garage" },
              { id: "racing", label: "Racing" },
              { id: "rescue", label: "Space Rescue" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "customise" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 space-y-2">
                <div className="font-bold text-amber-200 flex items-center gap-1.5">
                  <Paintbrush className="w-3.5 h-3.5" /> Paint &amp; Clearcoat Finish (Phase 146)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {VEHICLE_PAINT_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPaint(p.hex)}
                      className={`p-2 rounded-lg border text-left cursor-pointer ${
                        state.paintHex === p.hex
                          ? "border-amber-400 bg-amber-400/20 text-white"
                          : "border-white/10 bg-black/30 text-[#BDD6E6]"
                      }`}
                    >
                      <div className="font-bold text-[11px]">{p.name}</div>
                      <div className="text-[9px] opacity-80">{p.finish}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/30 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-sky-300">Underglow Lighting</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { label: "Cyan", hex: "#38BDF8" },
                    { label: "Emerald", hex: "#10B981" },
                    { label: "Violet", hex: "#A855F7" },
                  ].map((u) => (
                    <button
                      key={u.hex}
                      type="button"
                      onClick={() => onSelectUnderglow(u.hex)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.underglowHex === u.hex ? "bg-sky-400 text-black" : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {u.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "garage" && (
            <div className="space-y-2">
              {GARAGE_UPGRADES.map((u) => {
                const installed = state.installedUpgradeIds.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <Wrench className="w-3.5 h-3.5" /> {u.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{u.statBoost}</div>
                    </div>
                    <button
                      type="button"
                      disabled={installed}
                      onClick={() => onInstallUpgrade(u.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {installed ? "Installed ✓" : "Install"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "racing" && (
            <div className="space-y-2">
              {RACING_COMPETITIONS.map((r) => {
                const done = state.completedRaceIds.includes(r.id);
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-[#111726] border border-yellow-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-yellow-200 flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5" /> {r.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        World: {r.world} • {r.laps} Laps
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteRace(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-yellow-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Finished ✓" : "Race"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "rescue" && (
            <div className="space-y-2">
              {SPACE_RESCUE_MISSIONS.map((sr) => {
                const done = state.completedRescueIds.includes(sr.id);
                return (
                  <div
                    key={sr.id}
                    className="p-3 rounded-xl bg-[#111726] border border-rose-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-rose-200 flex items-center gap-1.5">
                        <LifeBuoy className="w-3.5 h-3.5" /> {sr.title}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Passengers: {sr.passengers} Crew
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onCompleteRescue(sr.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Rescued ✓" : "Evacuate"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
