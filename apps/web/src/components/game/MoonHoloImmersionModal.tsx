"use client";

import React, { useState } from "react";
import { Compass, FileSearch, Glasses, Layers, Radio, X } from "lucide-react";
import {
  ENVIRONMENTAL_CLUES,
  type HoloScreenId,
  type ImmersionEventId,
  type MoonBatch45State,
} from "@moon-paati/game-core";

interface MoonHoloImmersionModalProps {
  open: boolean;
  state: MoonBatch45State;
  onSetHoloScreen: (screen: HoloScreenId) => void;
  onDiscoverClue: (id: string) => void;
  onGenerateMission: (seed: number) => void;
  onUpdateVr: (comfort: boolean, snapDeg: 30 | 45 | 90) => void;
  onEmitEvent: (ev: ImmersionEventId) => void;
  onClose: () => void;
}

type Batch45Tab = "holo" | "story" | "missions" | "vr" | "framework";

export function MoonHoloImmersionModal({
  open,
  state,
  onSetHoloScreen,
  onDiscoverClue,
  onGenerateMission,
  onUpdateVr,
  onEmitEvent,
  onClose,
}: MoonHoloImmersionModalProps) {
  const [tab, setTab] = useState<Batch45Tab>("holo");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-holo-immersion-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#22D3EE]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#22D3EE]">
              Holo UI, Story Clues &amp; VR Arch (Phases 221–225)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Holo: {state.activeHoloScreen} • Clues: {state.discoveredClueIds.length}/
              {ENVIRONMENTAL_CLUES.length} • Events: {state.immersionEventCount}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Holo & Immersion"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "holo", label: "Holo UI" },
              { id: "story", label: "Env Clues" },
              { id: "missions", label: "Templates" },
              { id: "vr", label: "VR Arch" },
              { id: "framework", label: "Event Bus" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#22D3EE] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "holo" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" /> Interactive 3D Holo-Projector Feed
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["research-telemetry", "bharat-36-map", "mission-ops-feed"] as const).map((scr) => (
                  <button
                    key={scr}
                    type="button"
                    onClick={() => onSetHoloScreen(scr)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.activeHoloScreen === scr ? "bg-cyan-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {scr.split("-")[0]}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "story" &&
            ENVIRONMENTAL_CLUES.map((clue) => {
              const found = state.discoveredClueIds.includes(clue.id);
              return (
                <div
                  key={clue.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FileSearch className="w-3.5 h-3.5 text-amber-400" /> {clue.objectName}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {found ? clue.visualStory : `Location: ${clue.location}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={found}
                    onClick={() => onDiscoverClue(clue.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      found ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {found ? "Logged ✓" : "Examine"}
                  </button>
                </div>
              );
            })}

          {tab === "missions" && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onGenerateMission(state.generatedMissions.length)}
                className="w-full py-2 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Compass className="w-3.5 h-3.5" /> Generate Controlled Mission
              </button>
              {state.generatedMissions.map((m) => (
                <div
                  key={m.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="text-[10px] text-[#BDD6E6]/70">{m.objective}</div>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-300">+{m.rewardXp} XP</span>
                </div>
              ))}
            </div>
          )}

          {tab === "vr" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Glasses className="w-3.5 h-3.5 text-purple-400" /> Modular VR Camera &amp; Comfort Config
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Vignette: {state.vrComfortVignette ? "ON" : "OFF"} • Snap Turn: {state.vrSnapTurnDeg}°
              </div>
              <div className="flex gap-1.5">
                {([30, 45, 90] as const).map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => onUpdateVr(state.vrComfortVignette, deg)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                      state.vrSnapTurnDeg === deg ? "bg-purple-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "framework" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" /> Unified Immersion Event Bus
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Last Event: {state.lastImmersionEvent ?? "None"} • Dispatched: {state.immersionEventCount}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["storm-alert", "discovery-chime", "docking-lock"] as const).map((ev) => (
                  <button
                    key={ev}
                    type="button"
                    onClick={() => onEmitEvent(ev)}
                    className="py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                  >
                    {ev.split("-")[0]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
