"use client";

import React, { useState } from "react";
import { Activity, Footprints, Mountain, Volume2, Waves, X } from "lucide-react";
import {
  SPATIAL_AUDIO_ENVS,
  SUSPENSION_PROFILES,
  type MoonBatch42State,
  type SpatialAudioEnvId,
  type SurfaceKindId,
  type SuspensionProfileId,
} from "@moon-paati/game-core";

interface MoonPhysicsAudioModalProps {
  open: boolean;
  state: MoonBatch42State;
  onSetSuspension: (id: SuspensionProfileId) => void;
  onToggleFootprints: () => void;
  onStepSurface: (surface: SurfaceKindId) => void;
  onSetSlope: (deg: number) => void;
  onSetSpatialAudio: (id: SpatialAudioEnvId) => void;
  onTriggerRipple: () => void;
  onSetWaterQuality?: (q: "medium" | "high") => void;
  onClose: () => void;
}

type Batch42Tab = "suspension" | "footprints" | "gait" | "audio" | "water";

export function MoonPhysicsAudioModal({
  open,
  state,
  onSetSuspension,
  onToggleFootprints,
  onStepSurface,
  onSetSlope,
  onSetSpatialAudio,
  onTriggerRipple,
  onSetWaterQuality,
  onClose,
}: MoonPhysicsAudioModalProps) {
  const [tab, setTab] = useState<Batch42Tab>("suspension");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-physics-audio-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#0EA5E9]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Physics, Gait, Audio &amp; Water (Phases 206–210)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Suspension: {state.suspensionProfileId} • Steps: {state.footprintStepsCount} • Ripples:{" "}
              {state.waterRippleCount}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Physics & Audio"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "suspension", label: "Suspension" },
              { id: "footprints", label: "Footprints" },
              { id: "gait", label: "Gait" },
              { id: "audio", label: "Audio" },
              { id: "water", label: "Water" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#0EA5E9] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "suspension" &&
            SUSPENSION_PROFILES.map((sp) => {
              const active = state.suspensionProfileId === sp.id;
              return (
                <div
                  key={sp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5 text-amber-400" /> {sp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Spring: {sp.springRate} • Grip: {Math.round(sp.tyreGrip * 100)}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetSuspension(sp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Tune"}
                  </button>
                </div>
              );
            })}

          {tab === "footprints" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Footprints className="w-3.5 h-3.5 text-sky-400" /> Surface Footprints (
                  {state.footprintsEnabled ? "ON" : "OFF"})
                </span>
                <button
                  type="button"
                  onClick={onToggleFootprints}
                  className="px-2.5 py-1 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Toggle
                </button>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["lunar-regolith", "marina-sand", "ice-frost"] as const).map((surf) => (
                  <button
                    key={surf}
                    type="button"
                    onClick={() => onStepSurface(surf)}
                    className="py-1.5 rounded-lg bg-black/30 border border-white/10 text-[10px] font-bold text-[#BDD6E6] cursor-pointer"
                  >
                    Step {surf.split("-")[1]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "gait" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Mountain className="w-3.5 h-3.5 text-emerald-400" /> Slope-Aware Rex Gait ({state.terrainSlopeDeg}°)
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0, 18, 32].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => onSetSlope(deg)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                      state.terrainSlopeDeg === deg ? "bg-emerald-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {deg}° Slope
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "audio" &&
            SPATIAL_AUDIO_ENVS.map((env) => {
              const active = state.spatialAudioEnvId === env.id;
              return (
                <div
                  key={env.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-purple-400" /> {env.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Rolloff: {env.rolloffFactor}x • Occlusion: {env.occlusionDb} dB
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetSpatialAudio(env.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Select"}
                  </button>
                </div>
              );
            })}

          {tab === "water" && (
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between">
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5 text-cyan-400" /> Water Ripples &amp; Splash Physics
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Ripples Triggered: {state.waterRippleCount} • Quality: {state.waterQuality.toUpperCase()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onTriggerRipple}
                  className="px-3 py-1.5 rounded-lg bg-cyan-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Splash Ripple
                </button>
              </div>
              {onSetWaterQuality && (
                <div className="grid grid-cols-2 gap-1.5">
                  {(["medium", "high"] as const).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => onSetWaterQuality(q)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        state.waterQuality === q ? "bg-cyan-400 text-black" : "bg-[#111726] text-[#BDD6E6]"
                      }`}
                    >
                      Water Shader: {q}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
