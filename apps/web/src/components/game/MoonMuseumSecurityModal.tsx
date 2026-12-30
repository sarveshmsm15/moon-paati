"use client";

import React, { useState } from "react";
import { Award, Compass, Flame, Gem, ShieldAlert, X } from "lucide-react";
import {
  ENGINE_UPGRADES,
  EXHIBITION_DISPLAYS,
  MUSEUM_MILESTONES,
  NAVIGATION_UPGRADES,
  SECURITY_SYSTEMS,
  type MoonBatch35State,
} from "@moon-paati/game-core";

interface MoonMuseumSecurityModalProps {
  open: boolean;
  state: MoonBatch35State;
  onInstallEngine: (id: string) => void;
  onInstallNav: (id: string) => void;
  onActivateSecurity: (id: string) => void;
  onRunDrill: () => void;
  onCurateExhibit: (id: string) => void;
  onUnlockMilestone: (id: string) => void;
  onClose: () => void;
}

type Batch35Tab = "engines" | "nav" | "security" | "exhibition" | "museum";

export function MoonMuseumSecurityModal({
  open,
  state,
  onInstallEngine,
  onInstallNav,
  onActivateSecurity,
  onRunDrill,
  onCurateExhibit,
  onUnlockMilestone,
  onClose,
}: MoonMuseumSecurityModalProps) {
  const [tab, setTab] = useState<Batch35Tab>("engines");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-museum-security-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#A855F7]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#C084FC]">
              Upgrades, Security &amp; Museum (Phases 171–175)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Engines: {state.installedEngineIds.length}/{ENGINE_UPGRADES.length} • Exhibits:{" "}
              {state.curatedExhibitIds.length}/{EXHIBITION_DISPLAYS.length} • Milestones:{" "}
              {state.unlockedMilestoneIds.length}/{MUSEUM_MILESTONES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Museum & Security"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "engines", label: "Engines" },
              { id: "nav", label: "Nav" },
              { id: "security", label: "Security" },
              { id: "exhibition", label: "Exhibits" },
              { id: "museum", label: "Museum" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#A855F7] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "engines" &&
            ENGINE_UPGRADES.map((e) => {
              const installed = state.installedEngineIds.includes(e.id);
              return (
                <div
                  key={e.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-amber-400" /> {e.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      +{e.thrustBonusPct}% Thrust • +{e.fuelEfficiencyPct}% Efficiency • {e.rangeNote}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={installed}
                    onClick={() => onInstallEngine(e.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      installed ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                    }`}
                  >
                    {installed ? "Installed ✓" : "Install"}
                  </button>
                </div>
              );
            })}

          {tab === "nav" &&
            NAVIGATION_UPGRADES.map((n) => {
              const installed = state.installedNavIds.includes(n.id);
              return (
                <div
                  key={n.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Compass className="w-3.5 h-3.5 text-sky-400" /> {n.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {n.scanRangeMeters}m Range • {n.hazardDetection}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={installed}
                    onClick={() => onInstallNav(n.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      installed ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {installed ? "Installed ✓" : "Install"}
                  </button>
                </div>
              );
            })}

          {tab === "security" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between">
                <span className="text-[11px] font-mono text-emerald-200">
                  Perimeter Drill: {state.perimeterDrillPassed ? "Verified ✓" : "Pending"}
                </span>
                <button
                  type="button"
                  onClick={onRunDrill}
                  className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Run Drill
                </button>
              </div>
              {SECURITY_SYSTEMS.map((s) => {
                const active = state.activeSecurityIds.includes(s.id);
                return (
                  <div
                    key={s.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <ShieldAlert className="w-3.5 h-3.5 text-purple-400" /> {s.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">Layer: {s.layer}</div>
                    </div>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => onActivateSecurity(s.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        active ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                      }`}
                    >
                      {active ? "Armed ✓" : "Arm"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "exhibition" &&
            EXHIBITION_DISPLAYS.map((ex) => {
              const curated = state.curatedExhibitIds.includes(ex.id);
              return (
                <div
                  key={ex.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Gem className="w-3.5 h-3.5 text-cyan-400" /> {ex.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{ex.category}</div>
                  </div>
                  <button
                    type="button"
                    disabled={curated}
                    onClick={() => onCurateExhibit(ex.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      curated ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {curated ? "Displayed ✓" : "Display"}
                  </button>
                </div>
              );
            })}

          {tab === "museum" &&
            MUSEUM_MILESTONES.map((m) => {
              const unlocked = state.unlockedMilestoneIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#111726] border border-yellow-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-yellow-400" /> {m.title}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{m.recordText}</div>
                  </div>
                  <button
                    type="button"
                    disabled={unlocked}
                    onClick={() => onUnlockMilestone(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      unlocked ? "bg-emerald-500/20 text-emerald-300" : "bg-yellow-400 text-black"
                    }`}
                  >
                    {unlocked ? "Recorded ✓" : "Record"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
