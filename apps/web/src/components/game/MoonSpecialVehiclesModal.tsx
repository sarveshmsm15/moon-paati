"use client";

import React, { useState } from "react";
import { Ambulance, Compass, Hammer, TrainFront, Wind, X } from "lucide-react";
import {
  EMERGENCY_FLEET,
  HEAVY_MINING_VEHICLES,
  MAGLEV_TRANSIT_LINES,
  SPECIALIST_ROVER_FLEET,
  type MoonBatch27State,
} from "@moon-paati/game-core";

interface MoonSpecialVehiclesModalProps {
  open: boolean;
  state: MoonBatch27State;
  onDispatchEmergency: (id: string) => void;
  onSelectRover: (id: string) => void;
  onOperateMiner: (id: string) => void;
  onSetHoverAlt: (m: number) => void;
  onRideMaglev: (id: string) => void;
  onClose: () => void;
}

type Batch27Tab = "emergency" | "rovers" | "mining" | "maglev";

export function MoonSpecialVehiclesModal({
  open,
  state,
  onDispatchEmergency,
  onSelectRover,
  onOperateMiner,
  onSetHoverAlt,
  onRideMaglev,
  onClose,
}: MoonSpecialVehiclesModalProps) {
  const [tab, setTab] = useState<Batch27Tab>("emergency");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-special-vehicles-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FBBF24]">
              Emergency, Mining &amp; Maglev Fleet (Phases 131–135)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Mined: {state.minedTons}t • Hover: {state.hoverAltitudeM.toFixed(1)}m
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Special Vehicles"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "emergency", label: "Emergency" },
              { id: "rovers", label: "Rovers" },
              { id: "mining", label: "Mine & Hover" },
              { id: "maglev", label: "Maglev" },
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
          {tab === "emergency" && (
            <div className="space-y-2">
              {EMERGENCY_FLEET.map((u) => {
                const dispatched = state.dispatchedEmergencyIds.includes(u.id);
                return (
                  <div
                    key={u.id}
                    className="p-3 rounded-xl bg-[#111726] border border-red-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-red-200 flex items-center gap-1.5">
                        <Ambulance className="w-3.5 h-3.5" /> {u.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{u.role}</div>
                    </div>
                    <button
                      type="button"
                      disabled={dispatched}
                      onClick={() => onDispatchEmergency(u.id)}
                      className="px-3 py-1.5 rounded-lg bg-red-500 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-white text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {dispatched ? "Dispatched ✓" : "Dispatch"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "rovers" && (
            <div className="space-y-2">
              {SPECIALIST_ROVER_FLEET.map((r) => {
                const active = state.activeRoverId === r.id;
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" /> {r.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Grip: {r.terrainGrip} • Storage: {r.storageKg} kg
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onSelectRover(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {active ? "Active ✓" : "Deploy"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "mining" && (
            <div className="space-y-3">
              <div className="space-y-2">
                {HEAVY_MINING_VEHICLES.map((m) => (
                  <div
                    key={m.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Hammer className="w-3.5 h-3.5" /> {m.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {m.drillPowerMw} MW • +{m.oreYieldTons} tons/cycle
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOperateMiner(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      Excavate
                    </button>
                  </div>
                ))}
              </div>

              <div className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 space-y-2">
                <div className="font-bold text-teal-200 flex items-center gap-1.5">
                  <Wind className="w-3.5 h-3.5" /> Hovercraft Altitude Control (Phase 134)
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {[1.5, 2.5, 4.0].map((alt) => (
                    <button
                      key={alt}
                      type="button"
                      onClick={() => onSetHoverAlt(alt)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        state.hoverAltitudeM === alt ? "bg-teal-400 text-black" : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {alt.toFixed(1)}m Hover
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "maglev" && (
            <div className="space-y-2">
              {MAGLEV_TRANSIT_LINES.map((l) => {
                const active = state.activeMaglevId === l.id;
                return (
                  <div
                    key={l.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1.5">
                        <TrainFront className="w-3.5 h-3.5" /> {l.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Cruise: {l.speedKmh} km/h</div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onRideMaglev(l.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {active ? "In Transit ✓" : "Board"}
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
