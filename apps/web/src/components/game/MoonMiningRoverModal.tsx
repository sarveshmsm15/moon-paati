"use client";

import React, { useState } from "react";
import { Compass, Droplets, Gem, Hammer, Sparkles, Truck, X } from "lucide-react";
import {
  LUNAR_ROVER_SPECS,
  MOON_MINING_SITES,
  RARE_LUNAR_CRYSTALS,
  WATER_ICE_DEPOSITS,
  type MoonBatch8State,
} from "@moon-paati/game-core";

interface MoonMiningRoverModalProps {
  open: boolean;
  state: MoonBatch8State;
  onSelectRover: (roverId: string) => void;
  onToggleHeadlights: () => void;
  onRunMining: (siteId: string) => void;
  onCollectCrystal: (crystalId: string) => void;
  onExtractIce: (iceId: string) => void;
  onToggleMeteorShower: () => void;
  onRecoverMeteorImpact: () => void;
  onClose: () => void;
}

type Batch8Tab = "rovers" | "mining" | "crystals" | "meteors";

export function MoonMiningRoverModal({
  open,
  state,
  onSelectRover,
  onToggleHeadlights,
  onRunMining,
  onCollectCrystal,
  onExtractIce,
  onToggleMeteorShower,
  onRecoverMeteorImpact,
  onClose,
}: MoonMiningRoverModalProps) {
  const [tab, setTab] = useState<Batch8Tab>("rovers");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-mining-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#F59E0B]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F59E0B]">
              Rover, Mining &amp; Lunar Resources (Phases 036–040)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Ore: {state.totalOreUnits}u • Water Ice: {state.totalWaterLiters}L • Battery: {state.roverBatteryPct}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Rover & Mining"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "rovers", label: "Rovers" },
              { id: "mining", label: "Mining" },
              { id: "crystals", label: "Crystals & Ice" },
              { id: "meteors", label: "Meteors" },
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
          {tab === "rovers" && (
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#111726] border border-white/10">
                <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#FDE68A]">
                  <Truck className="w-3.5 h-3.5" /> Rover Headlights &amp; Power ({state.roverBatteryPct}%)
                </span>
                <button
                  type="button"
                  onClick={onToggleHeadlights}
                  className="px-2.5 py-1 rounded bg-sky-400/20 border border-sky-400/50 text-sky-200 text-[10px] font-bold uppercase cursor-pointer"
                >
                  {state.headlightsOn ? "Lights: ON" : "Lights: OFF"}
                </button>
              </div>
              {LUNAR_ROVER_SPECS.map((rover) => {
                const active = state.activeRoverId === rover.id;
                return (
                  <div
                    key={rover.id}
                    className={`p-3 rounded-xl border flex items-center justify-between ${
                      active ? "bg-[#F59E0B]/15 border-[#F59E0B]" : "bg-[#111726] border-white/10"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-[#F4EFE6]">{rover.name}</div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {rover.topSpeedMps} m/s • {rover.storageSlots} slots • {rover.batteryDrainPerSec}%/s drain
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onSelectRover(rover.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#F59E0B] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {active ? "Active ✓" : "Deploy"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "mining" && (
            <div className="space-y-2">
              {MOON_MINING_SITES.map((site) => {
                const mined = state.minedSiteIds.includes(site.id);
                return (
                  <div
                    key={site.id}
                    className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Hammer className="w-3.5 h-3.5" /> {site.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {site.oreType} • Yield: {site.yieldUnits} units
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={mined}
                      onClick={() => onRunMining(site.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#F59E0B] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {mined ? "Mined ✓" : "Mine"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "crystals" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Gem className="w-3.5 h-3.5" /> Rare Lunar Crystals
                </div>
                {RARE_LUNAR_CRYSTALS.map((cry) => {
                  const collected = state.collectedCrystalIds.includes(cry.id);
                  return (
                    <div
                      key={cry.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">
                          {cry.name} <span className="text-[10px] text-purple-300">({cry.rarity})</span>
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">Science Value: +{cry.scienceValue}</div>
                      </div>
                      <button
                        type="button"
                        disabled={collected}
                        onClick={() => onCollectCrystal(cry.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {collected ? "Collected ✓" : "Collect"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1">
                  <Droplets className="w-3.5 h-3.5" /> Underground Water Ice
                </div>
                {WATER_ICE_DEPOSITS.map((ice) => {
                  const extracted = state.extractedIceIds.includes(ice.id);
                  return (
                    <div
                      key={ice.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-cyan-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{ice.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          Purity: {ice.purityPct}% • Yield: {ice.litersYield}L
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={extracted}
                        onClick={() => onExtractIce(ice.id)}
                        className="px-3 py-1.5 rounded-lg bg-cyan-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {extracted ? "Extracted ✓" : "Extract"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === "meteors" && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#111726] border border-orange-400/35 space-y-2">
                <div className="font-bold text-orange-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Meteor Shower Simulation (Phase 040)
                </div>
                <p className="text-[10px] text-[#BDD6E6]/75">
                  Active meteor showers drop high-velocity chondrite fragments across the lunar mare.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={onToggleMeteorShower}
                    className="flex-1 py-1.5 rounded-lg bg-orange-400 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                  >
                    {state.meteorShowerActive ? "Pause Shower" : "Trigger Shower"}
                  </button>
                  <button
                    type="button"
                    onClick={onRecoverMeteorImpact}
                    className="flex-1 py-1.5 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase cursor-pointer"
                  >
                    Recover Fragment ({state.meteorImpactsRecovered})
                  </button>
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#111726] border border-white/10 text-[10px] text-[#BDD6E6]/80 flex items-center gap-2">
                <Compass className="w-4 h-4 text-[#F59E0B] shrink-0" />
                <span>Recovered meteor fragments add +4 ore units to your lunar expedition stockpile.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
