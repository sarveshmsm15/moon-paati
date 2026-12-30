"use client";

import React, { useState } from "react";
import { Eye, Gauge, Search, ShieldCheck, Sparkles, X } from "lucide-react";
import {
  INSPECTABLE_ARTIFACTS,
  VISOR_COATINGS,
  type InstrumentModeId,
  type MoonBatch44State,
  type VisorCoatingId,
} from "@moon-paati/game-core";

interface MoonVisorCockpitModalProps {
  open: boolean;
  state: MoonBatch44State;
  onInspect: (id: string) => void;
  onSetCoating: (id: VisorCoatingId) => void;
  onToggleVisorFx: () => void;
  onWipeVisor: () => void;
  onRepairSuit: () => void;
  onSetInstrumentMode: (mode: InstrumentModeId) => void;
  onClose: () => void;
}

type Batch44Tab = "inspect" | "helmet" | "visor" | "suit" | "instruments";

export function MoonVisorCockpitModal({
  open,
  state,
  onInspect,
  onSetCoating,
  onToggleVisorFx,
  onWipeVisor,
  onRepairSuit,
  onSetInstrumentMode,
  onClose,
}: MoonVisorCockpitModalProps) {
  const [tab, setTab] = useState<Batch44Tab>("inspect");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-visor-cockpit-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Inspection, Visor &amp; Cockpit (Phases 216–220)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Visor: {state.visorCoatingId} • Suit: {state.suitIntegrityPct}% • Mode:{" "}
              {state.instrumentMode.toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Visor & Instruments"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "inspect", label: "Inspect" },
              { id: "helmet", label: "Helmet" },
              { id: "visor", label: "Visor FX" },
              { id: "suit", label: "Suit" },
              { id: "instruments", label: "Cockpit" },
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
          {tab === "inspect" &&
            INSPECTABLE_ARTIFACTS.map((art) => {
              const active = state.inspectedArtifactId === art.id;
              return (
                <div
                  key={art.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Search className="w-3.5 h-3.5 text-sky-400" /> {art.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {art.origin} • {active ? art.analysisNote : "Ready for close inspection"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onInspect(art.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {active ? "Inspecting ✓" : "Inspect"}
                  </button>
                </div>
              );
            })}

          {tab === "helmet" &&
            VISOR_COATINGS.map((vc) => {
              const active = state.visorCoatingId === vc.id;
              return (
                <div
                  key={vc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> {vc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Reflectance: {Math.round(vc.metalness * 100)}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetCoating(vc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {active ? "Equipped ✓" : "Apply"}
                  </button>
                </div>
              );
            })}

          {tab === "visor" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-cyan-400" /> Visor Fog &amp; Dust Overlay (
                {state.visorFxEnabled ? "ON" : "OFF"})
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Fog: {state.visorFogPct}% • Regolith Dust: {state.visorDustPct}%
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={onWipeVisor}
                  className="px-2.5 py-1.5 rounded-lg bg-cyan-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Wipe Visor
                </button>
                <button
                  type="button"
                  onClick={onToggleVisorFx}
                  className="px-2.5 py-1.5 rounded-lg bg-white/10 text-[#BDD6E6] text-[10px] font-bold uppercase cursor-pointer"
                >
                  Toggle FX
                </button>
              </div>
            </div>
          )}

          {tab === "suit" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Spacesuit Integrity:{" "}
                  {state.suitIntegrityPct}%
                </div>
                <div className="text-[10px] text-[#BDD6E6]/75">Accessible visual damage &amp; seal repair</div>
              </div>
              <button
                type="button"
                disabled={state.suitIntegrityPct >= 100}
                onClick={onRepairSuit}
                className="px-3 py-1.5 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
              >
                {state.suitIntegrityPct >= 100 ? "Intact ✓" : "Repair Suit"}
              </button>
            </div>
          )}

          {tab === "instruments" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-purple-400" /> Cockpit Telemetry Display
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(["flight", "power", "environment"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSetInstrumentMode(m)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.instrumentMode === m ? "bg-purple-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6] bg-black/40 p-2 rounded-lg">
                {state.instrumentMode === "flight" && "PITCH: +2.4° • HDG: 048° • ALT: 1.8 km"}
                {state.instrumentMode === "power" && "BUS: 28.4V • ION CELL: 99% • TEMP: 215K"}
                {state.instrumentMode === "environment" && "CABIN: 101.3 kPa • O2: 21% • EXT: VACUUM"}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
