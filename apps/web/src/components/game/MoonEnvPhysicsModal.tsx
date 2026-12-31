"use client";

import React, { useState } from "react";
import { Box, Hammer, Moon, Trees, Users, X } from "lucide-react";
import {
  DESTRUCTIBLE_PROPS,
  PHYSICS_OBJECTS,
  SHADOW_TIERS,
  type CrowdModeId,
  type MoonBatch43State,
  type ShadowTierId,
  type WindPresetId,
} from "@moon-paati/game-core";

interface MoonEnvPhysicsModalProps {
  open: boolean;
  state: MoonBatch43State;
  onSetWind: (wind: WindPresetId) => void;
  onSetVegLod?: (distM: number) => void;
  onSetCrowd: (mode: CrowdModeId) => void;
  onFractureProp: (id: string) => void;
  onPushObject: (id: string, forceN: number) => void;
  onSetShadowTier: (tier: ShadowTierId) => void;
  onClose: () => void;
}

type Batch43Tab = "vegetation" | "crowd" | "destruction" | "weight" | "shadows";

export function MoonEnvPhysicsModal({
  open,
  state,
  onSetWind,
  onSetVegLod,
  onSetCrowd,
  onFractureProp,
  onPushObject,
  onSetShadowTier,
  onClose,
}: MoonEnvPhysicsModalProps) {
  const [tab, setTab] = useState<Batch43Tab>("vegetation");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-env-physics-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#10B981]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              Flora, Crowds, Mass &amp; Shadows (Phases 211–215)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Wind: {state.windPresetId} • Crowd: {state.crowdModeId} • Shadow: {state.shadowTierId.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Env & Shadows"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "vegetation", label: "Flora" },
              { id: "crowd", label: "Crowds" },
              { id: "destruction", label: "Props" },
              { id: "weight", label: "Mass" },
              { id: "shadows", label: "Shadows" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#10B981] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "vegetation" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Trees className="w-3.5 h-3.5 text-emerald-400" /> Instanced Flora Wind Response
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["calm", "coastal-breeze", "monsoon-gust"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => onSetWind(w)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.windPresetId === w ? "bg-emerald-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {w.replace("-", " ")}
                  </button>
                ))}
              </div>
              {onSetVegLod && (
                <div className="pt-1 space-y-1">
                  <div className="text-[10px] font-mono text-[#BDD6E6]/75">
                    Vegetation LOD Cutoff: {state.vegetationLodDistM}m
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[50, 80, 120].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => onSetVegLod(d)}
                        className={`py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                          state.vegetationLodDistM === d ? "bg-emerald-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                        }`}
                      >
                        {d}m LOD
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === "crowd" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-sky-400" /> City NPC Crowd Behaviour
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["commute", "festival-gather", "rain-shelter"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSetCrowd(m)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.crowdModeId === m ? "bg-sky-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {m.replace("-", " ")}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "destruction" &&
            DESTRUCTIBLE_PROPS.map((p) => {
              const broken = state.fracturedPropIds.includes(p.id);
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Hammer className="w-3.5 h-3.5 text-amber-400" /> {p.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Material: {p.material}</div>
                  </div>
                  <button
                    type="button"
                    disabled={broken}
                    onClick={() => onFractureProp(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      broken ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {broken ? "Fractured ✓" : "Break"}
                  </button>
                </div>
              );
            })}

          {tab === "weight" &&
            PHYSICS_OBJECTS.map((obj) => (
              <div
                key={obj.id}
                className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Box className="w-3.5 h-3.5 text-cyan-400" /> {obj.name}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Mass: {obj.massKg} kg
                    {state.lastPushedObjectId === obj.id ? ` • Slide: ${state.lastImpulseMeters}m` : ""}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onPushObject(obj.id, 90)}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Push 90N
                </button>
              </div>
            ))}

          {tab === "shadows" &&
            SHADOW_TIERS.map((st) => {
              const active = state.shadowTierId === st.id;
              return (
                <div
                  key={st.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Moon className="w-3.5 h-3.5 text-purple-400" /> {st.id.toUpperCase()} Shadow Cascade
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {st.mapSize}px Map • {st.distanceM}m Distance
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetShadowTier(st.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {active ? "Active ✓" : "Select"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
