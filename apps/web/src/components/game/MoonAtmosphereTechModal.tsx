"use client";

import React, { useState } from "react";
import { CloudRain, CloudFog, Lightbulb, Sun, Sunrise, X } from "lucide-react";
import {
  DAYLIGHT_PRESETS,
  WEATHER_PRESETS,
  type DaylightPhaseId,
  type MoonBatch41State,
  type RenderQualityTier,
  type WeatherId,
} from "@moon-paati/game-core";

interface MoonAtmosphereTechModalProps {
  open: boolean;
  state: MoonBatch41State;
  onSetWeather: (id: WeatherId) => void;
  onSetRainQuality: (tier: RenderQualityTier) => void;
  onToggleFog: () => void;
  onSetLightingQuality: (tier: RenderQualityTier) => void;
  onSetDaylight: (id: DaylightPhaseId) => void;
  onClose: () => void;
}

type Batch41Tab = "weather" | "rain" | "fog" | "lighting" | "daylight";

export function MoonAtmosphereTechModal({
  open,
  state,
  onSetWeather,
  onSetRainQuality,
  onToggleFog,
  onSetLightingQuality,
  onSetDaylight,
  onClose,
}: MoonAtmosphereTechModalProps) {
  const [tab, setTab] = useState<Batch41Tab>("weather");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-atmosphere-tech-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Weather, Rain PBR &amp; Daylight (Phases 201–205)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Weather: {state.weatherId} • Fog: {state.fogEnabled ? "ON" : "OFF"} • Daylight:{" "}
              {state.daylightPhaseId}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Atmosphere & Lighting"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "weather", label: "Weather" },
              { id: "rain", label: "Rain PBR" },
              { id: "fog", label: "Fog" },
              { id: "lighting", label: "Lighting" },
              { id: "daylight", label: "Daylight" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "weather" &&
            WEATHER_PRESETS.map((w) => {
              const active = state.weatherId === w.id;
              return (
                <div
                  key={w.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sun className="w-3.5 h-3.5 text-sky-400" /> {w.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      World: {w.world} • Visibility: {w.visibilityMeters}m
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetWeather(w.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Apply"}
                  </button>
                </div>
              );
            })}

          {tab === "rain" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <CloudRain className="w-3.5 h-3.5 text-cyan-400" /> Wet Road &amp; Puddle Clearcoat Quality
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Surface Wetness: {Math.round(state.rainWetness * 100)}% • Quality: {state.rainQuality.toUpperCase()}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["low", "medium", "high"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onSetRainQuality(tier)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.rainQuality === tier ? "bg-cyan-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "fog" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-indigo-400/25 flex items-center justify-between">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <CloudFog className="w-3.5 h-3.5 text-indigo-400" /> Distance-Aware Volumetric Fog
                </div>
                <div className="text-[10px] text-[#BDD6E6]/75">
                  Status: {state.fogEnabled ? "Enabled" : "Disabled"}
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleFog}
                className="px-3 py-1.5 rounded-lg bg-indigo-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                Toggle Fog
              </button>
            </div>
          )}

          {tab === "lighting" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" /> Global IBL &amp; Shadow Consistency
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                IBL Fill: {Math.round(state.iblIntensity * 100)}% • Tier: {state.lightingQuality.toUpperCase()}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["low", "medium", "high"] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => onSetLightingQuality(tier)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.lightingQuality === tier ? "bg-amber-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "daylight" &&
            DAYLIGHT_PRESETS.map((dp) => {
              const active = state.daylightPhaseId === dp.id;
              return (
                <div
                  key={dp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sunrise className="w-3.5 h-3.5 text-yellow-400" /> {dp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Sun: {dp.sunHex} • Intensity: {dp.sunIntensity}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetDaylight(dp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-yellow-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Set Sky"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
