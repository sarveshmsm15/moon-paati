"use client";

import React, { useState } from "react";
import { Anchor, Bot, Building2, Plane, X } from "lucide-react";
import {
  AIRPORT_FLIGHT_ROUTES,
  CITY_SERVICE_ROBOTS,
  PORT_CARGO_MANIFESTS,
  type AirportCheckInState,
  type PortOperationsState,
  type SmartBuildingState,
  type SmartLightingMode,
} from "@moon-paati/game-core";

interface EarthCityOpsModalProps {
  open: boolean;
  airportState: AirportCheckInState;
  portState: PortOperationsState;
  smartBuildings: Record<string, SmartBuildingState>;
  onBoardFlight: (flightId: string) => void;
  onDispatchCargo: (cargoId: string) => void;
  onUpdateBuilding: (
    buildingId: string,
    patch: Partial<Pick<SmartBuildingState, "accessCardUnlocked" | "lightingMode" | "currentFloor">>
  ) => void;
  onClose: () => void;
}

export function EarthCityOpsModal({
  open,
  airportState,
  portState,
  smartBuildings,
  onBoardFlight,
  onDispatchCargo,
  onUpdateBuilding,
  onClose,
}: EarthCityOpsModalProps) {
  const [tab, setTab] = useState<"airport" | "port" | "buildings" | "robots">("airport");
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-cityops-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Chennai City Operations
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Flights: {airportState.flightsCompleted} • Port Credits: ₹{portState.totalCreditsEarned}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close City Operations"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "airport" as const, label: "Airport", Icon: Plane },
            { id: "port" as const, label: "Port", Icon: Anchor },
            { id: "buildings" as const, label: "Smart Bldg", Icon: Building2 },
            { id: "robots" as const, label: "Robots", Icon: Bot },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase cursor-pointer ${
                tab === id ? "bg-[#38BDF8] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "airport" && (
            <div className="space-y-2">
              <p className="text-[11px] text-[#BDD6E6]/80">
                Chennai International Terminal (X=-165, Z=50). Check in &amp; fly directly to any regional destination:
              </p>
              {AIRPORT_FLIGHT_ROUTES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onBoardFlight(r.id);
                    onClose();
                  }}
                  className="w-full p-3 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 flex items-center justify-between cursor-pointer"
                >
                  <div className="text-left">
                    <div className="font-bold text-white">
                      {r.flightCode} → {r.destinationCity}
                    </div>
                    <div className="text-[10px] font-mono text-[#BDD6E6]/70">
                      Gate {r.gate} • {r.boardingStatus}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase">
                    Fly →
                  </span>
                </button>
              ))}
            </div>
          )}

          {tab === "port" && (
            <div className="space-y-2">
              <p className="text-[11px] text-[#BDD6E6]/80">
                Chennai Marina Cargo Port (X=205, Z=-240). Dispatch gantry crane containers for Wildarion credits:
              </p>
              {PORT_CARGO_MANIFESTS.map((c) => {
                const done = portState.completedCargoIds.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white">{c.cargoTitle}</div>
                      <div className="text-[10px] font-mono text-[#BDD6E6]/70">
                        {c.craneId} • {c.weightTons}t → {c.destinationBay}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onDispatchCargo(c.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        done
                          ? "bg-[#22C55E]/20 text-[#4ADE80] cursor-default"
                          : "bg-[#FBBF24] text-black hover:brightness-110"
                      }`}
                    >
                      {done ? "Dispatched ✓" : `Load (+₹${c.rewardCredits})`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "buildings" && (
            <div className="space-y-2.5">
              {Object.values(smartBuildings).map((b) => (
                <div key={b.buildingId} className="p-3 rounded-xl bg-[#111726] border border-white/15 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold uppercase text-white">{b.buildingId} Smart Grid</span>
                    <button
                      type="button"
                      onClick={() => onUpdateBuilding(b.buildingId, { accessCardUnlocked: !b.accessCardUnlocked })}
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase cursor-pointer ${
                        b.accessCardUnlocked ? "bg-[#22C55E]/25 text-[#4ADE80]" : "bg-[#EF4444]/25 text-[#FCA5A5]"
                      }`}
                    >
                      {b.accessCardUnlocked ? "Access Unlocked" : "Locked"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-mono text-[#BDD6E6]">
                      Elevator: Floor {b.currentFloor}/{b.maxFloors}
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateBuilding(b.buildingId, { currentFloor: b.currentFloor - 1 })}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateBuilding(b.buildingId, { currentFloor: b.currentFloor + 1 })}
                        className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {(["eco", "bright", "night_blue"] as SmartLightingMode[]).map((lm) => (
                      <button
                        key={lm}
                        type="button"
                        onClick={() => onUpdateBuilding(b.buildingId, { lightingMode: lm })}
                        className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold cursor-pointer ${
                          b.lightingMode === lm ? "bg-[#38BDF8] text-black" : "bg-white/10 text-white/75"
                        }`}
                      >
                        {lm.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "robots" && (
            <div className="space-y-2">
              {CITY_SERVICE_ROBOTS.map((bot) => (
                <div key={bot.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{bot.name}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[9px] font-bold uppercase text-black"
                      style={{ backgroundColor: bot.colorHex }}
                    >
                      {bot.role}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#BDD6E6]/80">{bot.statusLine}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
