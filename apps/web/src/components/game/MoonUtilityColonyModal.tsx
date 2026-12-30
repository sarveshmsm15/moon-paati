"use client";

import React, { useState } from "react";
import { Bot, Database, Droplets, Sprout, Sun, X } from "lucide-react";
import {
  GREENHOUSE_CROPS,
  RESEARCH_DATASETS,
  ROBOTIC_WORKERS,
  SOLAR_ARRAYS,
  type MoonBatch34State,
} from "@moon-paati/game-core";

interface MoonUtilityColonyModalProps {
  open: boolean;
  state: MoonBatch34State;
  onCleanSolar: () => void;
  onHarvestSolar: (id: string) => void;
  onPurifyWater: (liters: number) => void;
  onHarvestCrop: (id: string) => void;
  onAssignRobot: (id: string, role: "Transport" | "Repairs" | "Mining" | "Maintenance") => void;
  onAnalyzeData: (id: string) => void;
  onClose: () => void;
}

type Batch34Tab = "solar" | "water" | "greenhouse" | "robots" | "data";

export function MoonUtilityColonyModal({
  open,
  state,
  onCleanSolar,
  onHarvestSolar,
  onPurifyWater,
  onHarvestCrop,
  onAssignRobot,
  onAnalyzeData,
  onClose,
}: MoonUtilityColonyModalProps) {
  const [tab, setTab] = useState<Batch34Tab>("solar");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-utility-colony-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#FACC15]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#FACC15]">
              Solar, Water, Crops &amp; Bots (Phases 166–170)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Power: {state.batteryKwh} kWh • Water: {state.purifiedWaterLiters}L • Food: {state.harvestedFoodUnits}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Colony Utilities"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "solar", label: "Solar" },
              { id: "water", label: "Water" },
              { id: "greenhouse", label: "Crops" },
              { id: "robots", label: "Robots" },
              { id: "data", label: "Data Lab" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#FACC15] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "solar" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between">
                <span className="text-[11px] font-mono text-yellow-200">
                  Regolith Dust Coverage: {state.solarDustPct}%
                </span>
                <button
                  type="button"
                  onClick={onCleanSolar}
                  className="px-2.5 py-1 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Clean Panels
                </button>
              </div>
              {SOLAR_ARRAYS.map((arr) => (
                <div
                  key={arr.id}
                  className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-yellow-400" /> {arr.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Nominal: +{arr.outputKwh} kWh</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onHarvestSolar(arr.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-yellow-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Charge Grid
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === "water" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Droplets className="w-3.5 h-3.5 text-sky-400" /> UV &amp; Reverse-Osmosis Purification
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Raw Meltwater: {state.rawWaterLiters} L • Purified Potable: {state.purifiedWaterLiters} L
              </div>
              <button
                type="button"
                disabled={state.rawWaterLiters < 10}
                onClick={() => onPurifyWater(10)}
                className="px-3 py-1.5 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
              >
                Purify 10L Batch
              </button>
            </div>
          )}

          {tab === "greenhouse" &&
            GREENHOUSE_CROPS.map((crop) => {
              const canGrow = state.purifiedWaterLiters >= crop.waterCost;
              return (
                <div
                  key={crop.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sprout className="w-3.5 h-3.5 text-emerald-400" /> {crop.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Water: {crop.waterCost}L → Yield: +{crop.yieldUnits} Food
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canGrow}
                    onClick={() => onHarvestCrop(crop.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      canGrow ? "bg-emerald-400 text-black" : "bg-white/10 text-white/40"
                    }`}
                  >
                    Harvest Crop
                  </button>
                </div>
              );
            })}

          {tab === "robots" &&
            ROBOTIC_WORKERS.map((bot) => {
              const role = state.robotRoles[bot.id] ?? bot.defaultRole;
              return (
                <div
                  key={bot.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Bot className="w-3.5 h-3.5 text-amber-400" /> {bot.name}
                    </div>
                    <span className="text-[10px] font-mono text-amber-300">Role: {role}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {(["Transport", "Repairs", "Mining", "Maintenance"] as const).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => onAssignRobot(bot.id, r)}
                        className={`py-1 rounded text-[9px] font-bold uppercase cursor-pointer ${
                          role === r ? "bg-amber-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}

          {tab === "data" &&
            RESEARCH_DATASETS.map((ds) => {
              const analyzed = state.analyzedDatasetIds.includes(ds.id);
              return (
                <div
                  key={ds.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-purple-400" /> {ds.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {analyzed ? ds.finding : `Sample: ${ds.sampleRequired}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={analyzed}
                    onClick={() => onAnalyzeData(ds.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      analyzed ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {analyzed ? "Analyzed ✓" : "Analyze"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
