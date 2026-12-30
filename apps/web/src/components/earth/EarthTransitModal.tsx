"use client";

import React, { useState } from "react";
import { Bus, Car, MapPin, TrainFront, X } from "lucide-react";
import {
  AUTONOMOUS_TAXI_DESTINATIONS,
  CHENNAI_METRO_STATIONS,
  FUTURISTIC_CHENNAI_DISTRICTS,
  getCityBusScheduleSummary,
  type AutonomousTaxiState,
  type SyncedBusState,
} from "@moon-paati/game-core";

interface EarthTransitModalProps {
  open: boolean;
  playerPos: { x: number; z: number };
  taxiState: AutonomousTaxiState;
  busState: SyncedBusState;
  trafficLabel: string;
  onHailTaxi: (destinationId: string) => void;
  onRideMetro: (stationId: string) => void;
  onOpenBusModal: () => void;
  onClose: () => void;
}

export function EarthTransitModal({
  open,
  playerPos,
  taxiState,
  busState,
  trafficLabel,
  onHailTaxi,
  onRideMetro,
  onOpenBusModal,
  onClose,
}: EarthTransitModalProps) {
  const [tab, setTab] = useState<"taxi" | "metro" | "districts">("taxi");
  if (!open) return null;

  const busEta = getCityBusScheduleSummary(busState);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-transit-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Chennai Smart Transit Hub
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Traffic: {trafficLabel} • Next Bus: {busEta.nextStopName} ({busEta.etaSeconds}s)
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Transit Hub"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setTab("taxi")}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase cursor-pointer ${
              tab === "taxi" ? "bg-[#22C55E] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
            }`}
          >
            <Car className="w-3.5 h-3.5" /> EV Taxi
          </button>
          <button
            type="button"
            onClick={() => setTab("metro")}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase cursor-pointer ${
              tab === "metro" ? "bg-[#38BDF8] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
            }`}
          >
            <TrainFront className="w-3.5 h-3.5" /> Metro
          </button>
          <button
            type="button"
            onClick={() => setTab("districts")}
            className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase cursor-pointer ${
              tab === "districts" ? "bg-[#FBBF24] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
            }`}
          >
            <MapPin className="w-3.5 h-3.5" /> Districts
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "taxi" && (
            <>
              {taxiState.status === "en_route" && (
                <div className="p-3 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/50 text-[#4ADE80] font-mono text-[11px]">
                  Autonomous EV Taxi en route to {taxiState.targetName} ({taxiState.progressPct}%)
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {AUTONOMOUS_TAXI_DESTINATIONS.map((dest) => {
                  const distM = Math.round(Math.hypot(dest.pos[0] - playerPos.x, dest.pos[2] - playerPos.z));
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      disabled={distM < 4 || taxiState.status === "en_route"}
                      onClick={() => {
                        onHailTaxi(dest.id);
                        onClose();
                      }}
                      className="p-3 rounded-xl bg-[#111726] hover:bg-white/10 disabled:opacity-45 border border-white/15 text-left space-y-1 cursor-pointer transition"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white">{dest.name}</span>
                        <span className="font-mono text-[#22C55E]">₹{dest.fareInr}</span>
                      </div>
                      <div className="text-[10px] font-mono text-[#BDD6E6]/70">
                        {dest.district} • {distM}m away
                      </div>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBusModal();
                }}
                className="w-full py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/40 text-cyan-200 text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Bus className="w-3.5 h-3.5" /> Open Anna Salai City Bus Panel
              </button>
            </>
          )}

          {tab === "metro" && (
            <div className="space-y-2">
              <p className="text-[11px] text-[#BDD6E6]/80">
                Elevated Zero-Emission Chennai Sky-Metro (X = -26). Select a station to board and arrive:
              </p>
              {CHENNAI_METRO_STATIONS.map((st) => {
                const distM = Math.round(Math.hypot(st.pos[0] - playerPos.x, st.pos[2] - playerPos.z));
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => {
                      onRideMetro(st.id);
                      onClose();
                    }}
                    className="w-full p-3 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 flex items-center justify-between cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5 text-left">
                      <span
                        className="px-2 py-0.5 rounded font-mono text-[10px] font-bold text-black"
                        style={{ backgroundColor: st.lineColor }}
                      >
                        {st.code}
                      </span>
                      <div>
                        <div className="font-bold text-white">{st.name}</div>
                        <div className="text-[10px] font-mono text-[#BDD6E6]/65">{distM}m from Rex</div>
                      </div>
                    </div>
                    <span className="text-[10px] font-display font-bold uppercase text-[#38BDF8]">
                      Ride →
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === "districts" && (
            <div className="space-y-2">
              {FUTURISTIC_CHENNAI_DISTRICTS.map((d) => (
                <div
                  key={d.id}
                  className="p-3 rounded-xl bg-[#111726] border border-white/15 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{d.name}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase text-black"
                      style={{ backgroundColor: d.accentHex }}
                    >
                      {d.category}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#BDD6E6]/75">{d.description}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
