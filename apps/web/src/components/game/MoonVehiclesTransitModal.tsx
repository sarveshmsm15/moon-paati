"use client";

import React, { useState } from "react";
import { Bus, Car, Gauge, Navigation, Trophy, X } from "lucide-react";
import {
  AUTONOMOUS_TAXI_ROUTES,
  CITY_BUS_ROUTES,
  GROUND_VEHICLE_FLEET,
  type MoonBatch26State,
} from "@moon-paati/game-core";

interface MoonVehiclesTransitModalProps {
  open: boolean;
  state: MoonBatch26State;
  onSelectVehicle: (id: string) => void;
  onRunSportsTrial: () => void;
  onBookTaxi: (id: string) => void;
  onBoardBus: (id: string) => void;
  onClose: () => void;
}

type Batch26Tab = "fleet" | "sports" | "taxi" | "bus";

export function MoonVehiclesTransitModal({
  open,
  state,
  onSelectVehicle,
  onRunSportsTrial,
  onBookTaxi,
  onBoardBus,
  onClose,
}: MoonVehiclesTransitModalProps) {
  const [tab, setTab] = useState<Batch26Tab>("fleet");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-vehicles-transit-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Futuristic Vehicles &amp; Transit (Phases 126–130)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Active: {state.activeVehicleId} • Trials: {state.sportsTrialsCompleted}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Vehicles & Transit"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "fleet", label: "Cars & Bikes" },
              { id: "sports", label: "Sports GT" },
              { id: "taxi", label: "Auto-Taxi" },
              { id: "bus", label: "City Bus" },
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
          {tab === "fleet" && (
            <div className="space-y-2">
              {GROUND_VEHICLE_FLEET.map((v) => {
                const active = state.activeVehicleId === v.id;
                return (
                  <div
                    key={v.id}
                    className={`p-3 rounded-xl border flex items-center justify-between ${
                      active ? "bg-sky-500/15 border-sky-400" : "bg-[#111726] border-white/10"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#F4EFE6] flex items-center gap-1.5">
                        <Car className="w-3.5 h-3.5 text-sky-300" /> {v.name} ({v.category})
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {v.topSpeedKmh} km/h • {v.accelMps2} m/s² • Susp {v.suspensionStiffness}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onSelectVehicle(v.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#38BDF8] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {active ? "Selected ✓" : "Select"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "sports" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/35 space-y-2.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <Gauge className="w-4 h-4" /> Wildarion Apex GT Challenge (Phase 128)
              </div>
              <p className="text-[10px] text-[#BDD6E6]/80">
                285 km/h clearcoat carbon hyper-coupe with precision steering &amp; optional sprint trial.
              </p>
              <button
                type="button"
                onClick={onRunSportsTrial}
                className="w-full py-2 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Trophy className="w-3.5 h-3.5" /> Run Sports GT Sprint ({state.sportsTrialsCompleted} Done)
              </button>
            </div>
          )}

          {tab === "taxi" && (
            <div className="space-y-2">
              {AUTONOMOUS_TAXI_ROUTES.map((r) => {
                const booked = state.bookedTaxiId === r.id;
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-teal-200 flex items-center gap-1.5">
                        <Navigation className="w-3.5 h-3.5" /> {r.pickup} → {r.destination}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Autonomous EV • ETA {r.etaMin} min</div>
                    </div>
                    <button
                      type="button"
                      disabled={booked}
                      onClick={() => onBookTaxi(r.id)}
                      className="px-3 py-1.5 rounded-lg bg-teal-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {booked ? "En Route ✓" : "Summon"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "bus" && (
            <div className="space-y-2">
              {CITY_BUS_ROUTES.map((b) => {
                const boarded = state.boardedBusId === b.id;
                return (
                  <div
                    key={b.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <Bus className="w-3.5 h-3.5" /> {b.lineName}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Stops: {b.stops.join(" • ")} (Every {b.intervalMin}m)
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={boarded}
                      onClick={() => onBoardBus(b.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {boarded ? "Boarded ✓" : "Board"}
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
