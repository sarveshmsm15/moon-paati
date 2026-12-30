"use client";

import React, { useState } from "react";
import { DoorOpen, Orbit, Package, Plane, Radar, X } from "lucide-react";
import {
  AERIAL_DRONE_MODES,
  CARGO_SPACECRAFT_RUNS,
  INTERPLANETARY_SYSTEMS,
  SPACECRAFT_INTERIOR_ROOMS,
  type DroneMissionMode,
  type MoonBatch28State,
} from "@moon-paati/game-core";

interface MoonSpacecraftModalProps {
  open: boolean;
  state: MoonBatch28State;
  onDeployDrone: (mode: DroneMissionMode) => void;
  onTogglePersonalFlight: () => void;
  onLoadCargo: (id: string) => void;
  onCalibrateSystem: (id: string) => void;
  onInspectRoom: (id: string) => void;
  onClose: () => void;
}

type Batch28Tab = "drones" | "personal" | "cargo" | "interior";

export function MoonSpacecraftModal({
  open,
  state,
  onDeployDrone,
  onTogglePersonalFlight,
  onLoadCargo,
  onCalibrateSystem,
  onInspectRoom,
  onClose,
}: MoonSpacecraftModalProps) {
  const [tab, setTab] = useState<Batch28Tab>("drones");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-spacecraft-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Drones &amp; Spacecraft Fleet (Phases 136–140)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Drone: {state.droneDeployed ? state.droneMode : "Docked"} • Cargo: {state.loadedCargoTons}t
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Spacecraft Fleet"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "drones", label: "Drones" },
              { id: "personal", label: "Starling" },
              { id: "cargo", label: "Cargo & IP" },
              { id: "interior", label: "Interior" },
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
          {tab === "drones" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 space-y-2.5">
              <div className="font-bold text-sky-200 flex items-center gap-1.5">
                <Radar className="w-4 h-4" /> Deploy Aerial Scout Drone (Phase 136)
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {AERIAL_DRONE_MODES.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onDeployDrone(m)}
                    className={`py-1.5 px-2 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.droneDeployed && state.droneMode === m
                        ? "bg-[#38BDF8] text-black"
                        : "bg-black/40 text-[#BDD6E6] hover:bg-white/10"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "personal" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/35 space-y-2.5">
              <div className="font-bold text-sky-200 flex items-center gap-1.5">
                <Plane className="w-4 h-4" /> Starling Interceptor (Phase 137)
              </div>
              <div className="text-[10px] text-[#BDD6E6]/80">
                Status: {state.personalInFlight ? "Hovering / In Flight" : "Docked at Pad"}
              </div>
              <button
                type="button"
                onClick={onTogglePersonalFlight}
                className="w-full py-2 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                {state.personalInFlight ? "Dock Spacecraft" : "Launch Personal Craft"}
              </button>
            </div>
          )}

          {tab === "cargo" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5" /> Large Cargo Spacecraft (Phase 138)
                </div>
                {CARGO_SPACECRAFT_RUNS.map((c) => (
                  <div
                    key={c.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-[#F4EFE6]">{c.name}</div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Payload: +{c.payloadTons} tons</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onLoadCargo(c.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      Load Cargo
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Orbit className="w-3.5 h-3.5" /> Interplanetary Systems (Phase 139)
                </div>
                {INTERPLANETARY_SYSTEMS.map((sys) => {
                  const cal = state.calibratedSystemIds.includes(sys.id);
                  return (
                    <div
                      key={sys.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{sys.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{sys.spec}</div>
                      </div>
                      <button
                        type="button"
                        disabled={cal}
                        onClick={() => onCalibrateSystem(sys.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {cal ? "Ready ✓" : "Calibrate"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "interior" && (
            <div className="space-y-2">
              {SPACECRAFT_INTERIOR_ROOMS.map((rm) => {
                const inspected = state.inspectedRoomIds.includes(rm.id);
                return (
                  <div
                    key={rm.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-emerald-200 flex items-center gap-1.5">
                        <DoorOpen className="w-3.5 h-3.5" /> {rm.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">{rm.purpose}</div>
                    </div>
                    <button
                      type="button"
                      disabled={inspected}
                      onClick={() => onInspectRoom(rm.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {inspected ? "Inspected ✓" : "Enter"}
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
