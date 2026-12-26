"use client";

import React from "react";
import { X, Sun, CloudRain, Sparkles, Car, Gauge } from "lucide-react";
import type { QualityTier, TimeOfDayMode, WeatherMode } from "./AtmosphereAndSkyline3D";
import { playSfx } from "@/lib/audio";

export interface VehicleStyle {
  underglow: string;
  boostTier: 1 | 2 | 3 | 4;
}

interface EnvironmentPanelModalProps {
  quality: QualityTier;
  timeMode: TimeOfDayMode;
  weather: WeatherMode;
  vehicleStyle: VehicleStyle;
  onChangeQuality: (q: QualityTier) => void;
  onChangeTimeMode: (t: TimeOfDayMode) => void;
  onChangeWeather: (w: WeatherMode) => void;
  onChangeVehicleStyle: (v: VehicleStyle) => void;
  onClose: () => void;
}

const UNDERGLOW_COLORS = ["#38BDF8", "#E879F9", "#FACC15", "#4ADE80", "#F97316", "#F472B6"];

export function EnvironmentPanelModal({
  quality,
  timeMode,
  weather,
  vehicleStyle,
  onChangeQuality,
  onChangeTimeMode,
  onChangeWeather,
  onChangeVehicleStyle,
  onClose,
}: EnvironmentPanelModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#070B19] border-2 border-[#38BDF8] max-w-2xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-5 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.88)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#7DD3FC] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#E879F9]" /> AAA Graphics, Weather &amp; Garage
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              Tune performance profiles, dynamic day/night, weather effects &amp; vehicle neon styling.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Environment Panel"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Graphics Quality Profiles */}
        <section className="space-y-2">
          <p className="font-display text-xs font-bold uppercase text-[#FCD34D] flex items-center gap-1.5">
            <Gauge className="w-3.5 h-3.5" /> Graphics Profile
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(["low", "medium", "high", "ultra"] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => {
                  playSfx("click");
                  onChangeQuality(tier);
                }}
                className={`py-2.5 rounded-xl border-2 text-xs font-display font-bold uppercase transition-all ${
                  quality === tier
                    ? "bg-[#38BDF8] text-[#051021] border-white"
                    : "bg-[#111C33] text-white/80 border-white/15 hover:border-white/40"
                }`}
              >
                {tier}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-[#94A3B8]">
            LOW/MEDIUM boost mobile battery &amp; FPS; HIGH/ULTRA enable dynamic shadows, wider fog horizon &amp; dense skyline/weather FX.
          </p>
        </section>

        {/* Dynamic Day / Night Cycle */}
        <section className="space-y-2">
          <p className="font-display text-xs font-bold uppercase text-[#FDBA74] flex items-center gap-1.5">
            <Sun className="w-3.5 h-3.5" /> Time of Day
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "auto", label: "Auto Cycle" },
                { id: "sunrise", label: "🌅 Sunrise" },
                { id: "day", label: "☀️ Noon" },
                { id: "sunset", label: "🌇 Sunset" },
                { id: "night", label: "🌃 Neon Night" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSfx("click");
                  onChangeTimeMode(opt.id);
                }}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-display font-bold ${
                  timeMode === opt.id
                    ? "bg-[#F59E0B] text-[#18100A] border-white"
                    : "bg-[#111C33] text-white/80 border-white/15"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Dynamic Weather */}
        <section className="space-y-2">
          <p className="font-display text-xs font-bold uppercase text-[#67E8F9] flex items-center gap-1.5">
            <CloudRain className="w-3.5 h-3.5" /> Atmospheric Weather
          </p>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "clear", label: "✨ Clear" },
                { id: "aurora", label: "🌌 Aurora" },
                { id: "meteor", label: "☄️ Meteors" },
                { id: "dust", label: "🌪️ Dust Storm" },
                { id: "rain", label: "🌧️ Ion Rain" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSfx("click");
                  onChangeWeather(opt.id);
                }}
                className={`px-3 py-1.5 rounded-xl border-2 text-xs font-display font-bold ${
                  weather === opt.id
                    ? "bg-[#E879F9] text-[#1E1033] border-white"
                    : "bg-[#111C33] text-white/80 border-white/15"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>

        {/* Vehicle Garage & Customizer */}
        <section className="space-y-2.5 border-t border-white/12 pt-3">
          <p className="font-display text-xs font-bold uppercase text-[#86EFAC] flex items-center gap-1.5">
            <Car className="w-3.5 h-3.5" /> Vehicle Customizer &amp; Tuning
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-white/80">Neon Underglow:</span>
            {UNDERGLOW_COLORS.map((col) => (
              <button
                key={col}
                type="button"
                aria-label={`Underglow ${col}`}
                onClick={() => {
                  playSfx("collect");
                  onChangeVehicleStyle({ ...vehicleStyle, underglow: col });
                }}
                className={`w-7 h-7 rounded-full border-2 ${
                  vehicleStyle.underglow === col ? "border-white scale-110" : "border-black/50"
                }`}
                style={{ backgroundColor: col }}
              />
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                { tier: 1, label: "Stock (1.0×)" },
                { tier: 2, label: "Turbo (1.15×)" },
                { tier: 3, label: "Hyper (1.3×)" },
                { tier: 4, label: "Orbital (1.45×)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.tier}
                type="button"
                onClick={() => {
                  playSfx("click");
                  onChangeVehicleStyle({ ...vehicleStyle, boostTier: opt.tier });
                }}
                className={`px-3 py-1.5 rounded-xl border-2 text-[11px] font-display font-bold ${
                  vehicleStyle.boostTier === opt.tier
                    ? "bg-[#4ADE80] text-[#052E16] border-white"
                    : "bg-[#111C33] text-white/80 border-white/15"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
