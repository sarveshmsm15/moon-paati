"use client";

import React, { useState } from "react";
import { Antenna, FlaskConical, Radio, Rocket, Telescope, X } from "lucide-react";
import {
  ABANDONED_SPACECRAFT,
  ALIEN_TRANSMISSIONS,
  LUNAR_COMM_TOWERS,
  LUNAR_RESEARCH_LABS,
  OBSERVATORY_TARGETS,
  type MoonBatch9State,
} from "@moon-paati/game-core";

interface MoonObservatoryCommsModalProps {
  open: boolean;
  state: MoonBatch9State;
  onMapTarget: (targetId: string) => void;
  onRunExperiment: (labId: string) => void;
  onSalvageWreck: (wreckId: string) => void;
  onTriangulateSignal: (signalId: string) => void;
  onAlignTower: (towerId: string) => void;
  onClose: () => void;
}

type Batch9Tab = "observatory" | "labs" | "wrecks" | "signals";

export function MoonObservatoryCommsModal({
  open,
  state,
  onMapTarget,
  onRunExperiment,
  onSalvageWreck,
  onTriangulateSignal,
  onAlignTower,
  onClose,
}: MoonObservatoryCommsModalProps) {
  const [tab, setTab] = useState<Batch9Tab>("observatory");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-observatory-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Observatory, Labs &amp; Comms (Phases 041–045)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Science: {state.totalSciencePoints} • Parts: {state.recoveredPartsCount} •{" "}
              {state.emergencyTransmissionSent ? "Emergency Link Online ✓" : "Relay Standby"}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Observatory & Comms"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "observatory", label: "Telescope" },
              { id: "labs", label: "Labs" },
              { id: "wrecks", label: "Wrecks" },
              { id: "signals", label: "Signals" },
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

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "observatory" && (
            <div className="space-y-2">
              {OBSERVATORY_TARGETS.map((target) => {
                const mapped = state.discoveredTargetIds.includes(target.id);
                return (
                  <div
                    key={target.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Telescope className="w-3.5 h-3.5" /> {target.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Sector {target.sector} • Az {target.azimuthDeg}° El {target.elevationDeg}° • +{target.scienceReward} Sci
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={mapped}
                      onClick={() => onMapTarget(target.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#38BDF8] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {mapped ? "Mapped ✓" : "Track"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "labs" && (
            <div className="space-y-2">
              {LUNAR_RESEARCH_LABS.map((lab) => {
                const done = state.completedExperimentIds.includes(lab.id);
                return (
                  <div
                    key={lab.id}
                    className="p-3 rounded-xl bg-[#111726] border border-cyan-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-cyan-200 flex items-center gap-1.5">
                        <FlaskConical className="w-3.5 h-3.5" /> {lab.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {lab.researcherName} • {lab.experimentTitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onRunExperiment(lab.id)}
                      className="px-3 py-1.5 rounded-lg bg-cyan-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {done ? "Complete ✓" : "Run Lab"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "wrecks" && (
            <div className="space-y-2">
              {ABANDONED_SPACECRAFT.map((wreck) => {
                const salvaged = state.salvagedWreckIds.includes(wreck.id);
                return (
                  <div
                    key={wreck.id}
                    className="p-3 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-amber-200 flex items-center gap-1.5">
                        <Rocket className="w-3.5 h-3.5" /> {wreck.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Era: {wreck.era} • +{wreck.recoverableParts} Recoverable Parts
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={salvaged}
                      onClick={() => onSalvageWreck(wreck.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {salvaged ? "Salvaged ✓" : "Salvage"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "signals" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5" /> Alien Transmission Network (Phase 044)
                </div>
                {ALIEN_TRANSMISSIONS.map((sig) => {
                  const locked = state.triangulatedSignalIds.includes(sig.id);
                  return (
                    <div
                      key={sig.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">
                          {sig.name} <span className="text-[10px] text-purple-300">({sig.frequencyMhz} MHz)</span>
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          {locked ? sig.decodedFragment : "Encrypted carrier wave awaiting triangulation"}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={locked}
                        onClick={() => onTriangulateSignal(sig.id)}
                        className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {locked ? "Decoded ✓" : "Scan"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                  <Antenna className="w-3.5 h-3.5" /> Lunar Comm Towers (Phase 045)
                </div>
                {LUNAR_COMM_TOWERS.map((tower) => {
                  const aligned = state.alignedTowerIds.includes(tower.id);
                  return (
                    <div
                      key={tower.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">{tower.name}</div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{tower.band}</div>
                      </div>
                      <button
                        type="button"
                        disabled={aligned}
                        onClick={() => onAlignTower(tower.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {aligned ? "Aligned ✓" : "Align"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
