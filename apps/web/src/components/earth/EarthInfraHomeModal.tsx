"use client";

import React, { useState } from "react";
import { Droplets, Home, Sprout, Sun, X, Zap } from "lucide-react";
import {
  CITY_POWER_SUBSTATIONS,
  FLOOD_DRAINAGE_ZONES,
  ROOFTOP_VERTICAL_FARMS,
  SMART_HOME_APPLIANCES,
  computeFloodWaterLevel,
  getDayNightPhaseSummary,
  type CityInfraAndHomeState,
} from "@moon-paati/game-core";

interface EarthInfraHomeModalProps {
  open: boolean;
  infraState: CityInfraAndHomeState;
  rainIntensity: number;
  simHour: number;
  onClearDrain: (id: string) => void;
  onRepairSubstation: (id: string) => void;
  onToggleAppliance: (id: string) => void;
  onHarvestFarm: (id: string) => void;
  onClose: () => void;
}

export function EarthInfraHomeModal({
  open,
  infraState,
  rainIntensity,
  simHour,
  onClearDrain,
  onRepairSubstation,
  onToggleAppliance,
  onHarvestFarm,
  onClose,
}: EarthInfraHomeModalProps) {
  const [tab, setTab] = useState<"flood" | "grid" | "home" | "farms">("flood");
  if (!open) return null;

  const floodM = computeFloodWaterLevel(rainIntensity, infraState.clearedDrainIds.length);
  const daySummary = getDayNightPhaseSummary(simHour);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-infra-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              City Grid, Smart Home &amp; Vertical Farms
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              {daySummary.period} • Lamps: {daySummary.streetLampsOn ? "ON" : "OFF"} • Solar: {daySummary.solarOutputPct}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Infra & Home"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "flood" as const, label: "Drainage", Icon: Droplets },
            { id: "grid" as const, label: "Power Grid", Icon: Zap },
            { id: "home" as const, label: "Smart Home", Icon: Home },
            { id: "farms" as const, label: "Farms", Icon: Sprout },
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
          {tab === "flood" && (
            <>
              <div className="p-3 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-between">
                <span className="font-bold text-sky-200">Surface Flood Level</span>
                <span className="font-mono font-bold text-white">{floodM.toFixed(2)}m</span>
              </div>
              {FLOOD_DRAINAGE_ZONES.map((z) => {
                const cleared = infraState.clearedDrainIds.includes(z.id);
                return (
                  <div key={z.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between">
                    <span className="font-bold text-white">{z.name}</span>
                    <button
                      type="button"
                      disabled={cleared}
                      onClick={() => onClearDrain(z.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        cleared ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#38BDF8] text-black"
                      }`}
                    >
                      {cleared ? "Cleared ✓" : "Clear Pump"}
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === "grid" &&
            CITY_POWER_SUBSTATIONS.map((sub) => {
              const online = infraState.repairedSubstationIds.includes(sub.id);
              return (
                <div key={sub.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">{sub.name}</div>
                    <div className="text-[10px] font-mono text-[#BDD6E6]/70">{sub.capacityMw} MW Capacity</div>
                  </div>
                  <button
                    type="button"
                    disabled={online}
                    onClick={() => onRepairSubstation(sub.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      online ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#FBBF24] text-black"
                    }`}
                  >
                    {online ? "Online ✓" : "Repair Grid"}
                  </button>
                </div>
              );
            })}

          {tab === "home" && (
            <>
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/35 flex items-center gap-2 text-[11px] text-amber-200">
                <Sun className="w-4 h-4 shrink-0" /> Rex&apos;s Adyar Smart Home Controls
              </div>
              {SMART_HOME_APPLIANCES.map((app) => {
                const on = infraState.activeApplianceIds.includes(app.id);
                return (
                  <div key={app.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{app.label}</div>
                      <div className="text-[10px] font-mono text-[#BDD6E6]/70">{app.powerKw} kW</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleAppliance(app.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        on ? "bg-[#22C55E] text-black" : "bg-white/10 text-white/75"
                      }`}
                    >
                      {on ? "ON" : "OFF"}
                    </button>
                  </div>
                );
              })}
            </>
          )}

          {tab === "farms" && (
            <>
              <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-between text-[11px]">
                <span className="text-emerald-200 font-bold">Total Harvested Hydro-Crops</span>
                <span className="font-mono font-bold text-white">{infraState.harvestedCropUnits} units</span>
              </div>
              {ROOFTOP_VERTICAL_FARMS.map((farm) => {
                const done = infraState.irrigatedFarmIds.includes(farm.id);
                return (
                  <div key={farm.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{farm.name}</div>
                      <div className="text-[10px] text-emerald-300">{farm.crop}</div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onHarvestFarm(farm.id)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                        done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#22C55E] text-black"
                      }`}
                    >
                      {done ? "Harvested ✓" : `Irrigate (+${farm.yieldUnits})`}
                    </button>
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
