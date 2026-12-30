"use client";

import React, { useState } from "react";
import { Compass, Fuel, Gauge, Rocket, Wrench, X } from "lucide-react";
import {
  CELESTIAL_DESTINATIONS,
  FLIGHT_SEQUENCE_STAGES,
  type MoonBatch29State,
} from "@moon-paati/game-core";

interface MoonCockpitFlightModalProps {
  open: boolean;
  state: MoonBatch29State;
  onToggleSwitch: (key: keyof MoonBatch29State["cockpitSwitches"]) => void;
  onAdvanceFlight: () => void;
  onSelectDestination: (id: string) => void;
  onRefuel: () => void;
  onRepairHull: () => void;
  onClose: () => void;
}

type Batch29Tab = "cockpit" | "flight" | "nav" | "fuel";

export function MoonCockpitFlightModal({
  open,
  state,
  onToggleSwitch,
  onAdvanceFlight,
  onSelectDestination,
  onRefuel,
  onRepairHull,
  onClose,
}: MoonCockpitFlightModalProps) {
  const [tab, setTab] = useState<Batch29Tab>("cockpit");

  if (!open) return null;

  const currentFlight = FLIGHT_SEQUENCE_STAGES[state.flightStageIndex] ?? "Pre-Flight Ignition";

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-cockpit-flight-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Cockpit, Space Nav &amp; Repair (Phases 141–145)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Fuel: {state.fuelPct}% • Energy: {state.energyPct}% • Hull: {state.hullIntegrityPct}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Cockpit & Flight"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "cockpit", label: "Cockpit" },
              { id: "flight", label: "Launch/Land" },
              { id: "nav", label: "Space Nav" },
              { id: "fuel", label: "Fuel & Repair" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "cockpit" && (
            <div className="space-y-2">
              {(
                [
                  { key: "horizon", label: "Artificial Horizon Gyro" },
                  { key: "thrusterVector", label: "Gimbal Thrust Vectoring" },
                  { key: "transponder", label: "Orbital Docking Transponder" },
                ] as const
              ).map((sw) => {
                const on = state.cockpitSwitches[sw.key];
                return (
                  <div
                    key={sw.key}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <span className="font-bold text-sky-200 flex items-center gap-1.5">
                      <Gauge className="w-3.5 h-3.5" /> {sw.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSwitch(sw.key)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        on ? "bg-emerald-400 text-black" : "bg-black/40 text-[#BDD6E6]"
                      }`}
                    >
                      {on ? "ON ✓" : "OFF"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "flight" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/35 space-y-2.5">
              <div className="font-bold text-amber-200 flex items-center gap-1.5">
                <Rocket className="w-4 h-4" /> Flight Sequence (Phase 142)
              </div>
              <div className="text-[11px] text-[#F4EFE6]">
                Active Phase: <span className="font-bold text-amber-300">{currentFlight}</span>
              </div>
              <button
                type="button"
                onClick={onAdvanceFlight}
                className="w-full py-2 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                Execute Next Flight Phase
              </button>
            </div>
          )}

          {tab === "nav" && (
            <div className="space-y-2">
              {CELESTIAL_DESTINATIONS.map((d) => {
                const selected = state.selectedDestinationId === d.id;
                return (
                  <div
                    key={d.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1.5">
                        <Compass className="w-3.5 h-3.5" /> {d.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {d.distanceKm.toLocaleString()} km • Hazard: {d.hazard}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={selected}
                      onClick={() => onSelectDestination(d.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {selected ? "Locked ✓" : "Plot"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "fuel" && (
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between">
                <div>
                  <div className="font-bold text-teal-200 flex items-center gap-1.5">
                    <Fuel className="w-3.5 h-3.5" /> Propellant &amp; Energy Core
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Fuel: {state.fuelPct}% • Energy: {state.energyPct}%
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onRefuel}
                  className="px-3 py-1.5 rounded-lg bg-teal-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  Refuel 100%
                </button>
              </div>
              <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between">
                <div>
                  <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5" /> Hull &amp; Thermal Tiles
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">Integrity: {state.hullIntegrityPct}%</div>
                </div>
                <button
                  type="button"
                  onClick={onRepairHull}
                  className="px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                >
                  Repair 100%
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
