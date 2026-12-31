"use client";

import React, { useState } from "react";
import { Flame, ShieldAlert, Wind, X } from "lucide-react";
import {
  LOW_G_TUNING,
  LUNAR_DUST_STORM_PRESETS,
  LUNAR_LAVA_TUBES,
  OXYGEN_REFILL_STATIONS,
  computeLunarMomentumVector,
  type LunarDustStormLevel,
  type MoonSurvivalBatch7State,
} from "@moon-paati/game-core";

interface MoonSurvivalModalProps {
  open: boolean;
  state: MoonSurvivalBatch7State;
  onChangeDustStorm: (lvl: LunarDustStormLevel) => void;
  onSurveyTube: (id: string) => void;
  onRefillO2: () => void;
  onEquipShield: () => void;
  onClose: () => void;
}

export function MoonSurvivalModal({
  open,
  state,
  onChangeDustStorm,
  onSurveyTube,
  onRefillO2,
  onEquipShield,
  onClose,
}: MoonSurvivalModalProps) {
  const [momentum, setMomentum] = useState({ vx: 0, vz: 0 });
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-survival-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Lunar Survival &amp; Lava Tubes (Phases 031–035)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              O2: {state.oxygenPct}% • Rad Exposure: {state.radExposure} mSv • 0.165G Low-G
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Lunar Survival"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {/* O2 & Radiation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/35 space-y-2">
              <div className="font-bold text-sky-300">Oxygen Tank ({state.oxygenPct}%)</div>
              <div className="text-[10px] text-[#BDD6E6]/75">
                {OXYGEN_REFILL_STATIONS.length} Refill Airlocks Active
              </div>
              <button
                type="button"
                onClick={onRefillO2}
                className="w-full py-1.5 rounded-lg bg-[#38BDF8] text-black text-[10px] font-extrabold uppercase cursor-pointer"
              >
                Emergency O2 Refill
              </button>
            </div>
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/35 space-y-2">
              <div className="font-bold text-amber-300 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Radiation Shield
              </div>
              <div className="text-[10px] text-[#BDD6E6]/75">
                {state.shieldUpgraded ? "Gold-Foil Suit Shield Active ✓" : "Standard Suit Lining"}
              </div>
              <button
                type="button"
                disabled={state.shieldUpgraded}
                onClick={onEquipShield}
                className={`w-full py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                  state.shieldUpgraded ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#FBBF24] text-black"
                }`}
              >
                {state.shieldUpgraded ? "Shielded ✓" : "Equip Rad-Shield"}
              </button>
            </div>
          </div>

          {/* Low-G Physics Impulse (Phase 033) */}
          <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between gap-2">
            <div>
              <div className="font-bold text-purple-300">Low-Gravity Momentum ({LOW_G_TUNING.gravityMps2} m/s²)</div>
              <div className="text-[10px] font-mono text-[#BDD6E6]/80">
                EVA Drift: vx={momentum.vx} vz={momentum.vz} • Preserve {Math.round(LOW_G_TUNING.momentumPreserve * 100)}%
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMomentum((m) => computeLunarMomentumVector(m.vx, m.vz, 0.8, -0.6, 0.05))}
              className="px-2.5 py-1.5 rounded-lg bg-purple-400 text-black text-[10px] font-extrabold uppercase shrink-0 cursor-pointer"
            >
              Test Thruster
            </button>
          </div>

          {/* Dust Storm */}
          <div className="p-3 rounded-xl bg-[#111726] border border-white/15 space-y-2">
            <div className="font-bold text-white flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-cyan-300" /> Lunar Dust Storm Condition
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["clear", "electrostatic_haze", "dust_squall"] as LunarDustStormLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => onChangeDustStorm(lvl)}
                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase cursor-pointer ${
                    state.dustStorm === lvl ? "bg-[#38BDF8] text-black" : "bg-white/10 text-white/75"
                  }`}
                >
                  {LUNAR_DUST_STORM_PRESETS[lvl].label.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Lava Tubes */}
          <div className="space-y-2">
            <div className="font-bold text-orange-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Lunar Lava Tubes
            </div>
            {LUNAR_LAVA_TUBES.map((tube) => {
              const done = state.surveyedTubeIds.includes(tube.id);
              return (
                <div key={tube.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-white">{tube.name}</div>
                    <div className="text-[10px] font-mono text-orange-200/80">
                      {tube.lengthM}m • Vent {tube.thermalVentKelvin}K
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onSurveyTube(tube.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-orange-500 text-black"
                    }`}
                  >
                    {done ? "Surveyed ✓" : "Survey"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
