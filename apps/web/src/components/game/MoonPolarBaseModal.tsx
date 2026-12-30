"use client";

import React, { useState } from "react";
import { Building2, Compass, Cpu, Leaf, Sparkles, X } from "lucide-react";
import {
  ALIEN_CITY_DISTRICTS,
  GRAVITY_CHAMBERS,
  LUNAR_ECOSYSTEM_ORGANISMS,
  LUNAR_EXPEDITIONS,
  POLAR_BASE_FACILITIES,
  type MoonBatch10State,
} from "@moon-paati/game-core";

interface MoonPolarBaseModalProps {
  open: boolean;
  state: MoonBatch10State;
  onStudyOrganism: (id: string) => void;
  onSolveChamber: (id: string) => void;
  onExploreDistrict: (id: string) => void;
  onLaunchExpedition: (id: string) => string | null;
  onUpgradeFacility: (id: string) => void;
  onClose: () => void;
}

type Batch10Tab = "ecosystems" | "gravity" | "aliencity" | "polarbase";

export function MoonPolarBaseModal({
  open,
  state,
  onStudyOrganism,
  onSolveChamber,
  onExploreDistrict,
  onLaunchExpedition,
  onUpgradeFacility,
  onClose,
}: MoonPolarBaseModalProps) {
  const [tab, setTab] = useState<Batch10Tab>("ecosystems");
  const [expErr, setExpErr] = useState<string | null>(null);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-polar-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#2DD4BF]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#2DD4BF]">
              Polar Base, Ecosystems &amp; Alien City (Phases 046–050)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Bio-Science: {state.bioSciencePoints} • Rations: {state.expeditionRations} • Energy:{" "}
              {state.expeditionEnergyPct}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Polar Base"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "ecosystems", label: "Ecosystems" },
              { id: "gravity", label: "Gravity Lab" },
              { id: "aliencity", label: "Alien City" },
              { id: "polarbase", label: "Polar Base" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#2DD4BF] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 text-xs">
          {tab === "ecosystems" && (
            <div className="space-y-2">
              {LUNAR_ECOSYSTEM_ORGANISMS.map((org) => {
                const studied = state.studiedOrganismIds.includes(org.id);
                return (
                  <div
                    key={org.id}
                    className="p-3 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-teal-200 flex items-center gap-1.5">
                        <Leaf className="w-3.5 h-3.5" /> {org.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {org.habitat} • {org.adaptation}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={studied}
                      onClick={() => onStudyOrganism(org.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#2DD4BF] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {studied ? "Studied ✓" : "Sample"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "gravity" && (
            <div className="space-y-2">
              {GRAVITY_CHAMBERS.map((ch) => {
                const solved = state.solvedChamberIds.includes(ch.id);
                return (
                  <div
                    key={ch.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-sky-200 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> {ch.name} ({ch.gravityG}G)
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Puzzle: {ch.puzzleName} • +{ch.rewardXp} Sci
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={solved}
                      onClick={() => onSolveChamber(ch.id)}
                      className="px-3 py-1.5 rounded-lg bg-sky-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {solved ? "Solved ✓" : "Test"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "aliencity" && (
            <div className="space-y-2">
              {ALIEN_CITY_DISTRICTS.map((dist) => {
                const explored = state.exploredCityDistrictIds.includes(dist.id);
                return (
                  <div
                    key={dist.id}
                    className="p-3 rounded-xl bg-[#111726] border border-purple-400/30 flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-purple-200 flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5" /> {dist.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Depth {dist.depthMeters}m • Tech: {dist.ancientTech}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={explored}
                      onClick={() => onExploreDistrict(dist.id)}
                      className="px-3 py-1.5 rounded-lg bg-purple-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                    >
                      {explored ? "Explored ✓" : "Enter"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "polarbase" && (
            <div className="space-y-3">
              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1">
                  <Compass className="w-3.5 h-3.5" /> Survival Expeditions (Phase 049)
                </div>
                {expErr && <div className="text-[10px] text-rose-400">{expErr}</div>}
                {LUNAR_EXPEDITIONS.map((exp) => {
                  const done = state.completedExpeditionIds.includes(exp.id);
                  return (
                    <div
                      key={exp.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">
                          {exp.name} ({exp.distanceKm} km)
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">
                          Requires: {exp.rationsRequired} Rations • {exp.energyRequiredPct}% Energy
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={done}
                        onClick={() => {
                          const err = onLaunchExpedition(exp.id);
                          setExpErr(err);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-amber-400 disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {done ? "Complete ✓" : "Launch"}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2">
                <div className="text-[10px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Polar Research Base Facilities (Phase 050)
                </div>
                {POLAR_BASE_FACILITIES.map((fac) => {
                  const lvl = state.facilityLevels[fac.id] ?? 1;
                  const maxed = lvl >= fac.maxLevel;
                  return (
                    <div
                      key={fac.id}
                      className="p-2.5 rounded-xl bg-[#111726] border border-teal-400/30 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-[#F4EFE6]">
                          {fac.name} <span className="text-[10px] text-teal-300">Lv.{lvl}</span>
                        </div>
                        <div className="text-[10px] text-[#BDD6E6]/75">{fac.role}</div>
                      </div>
                      <button
                        type="button"
                        disabled={maxed}
                        onClick={() => onUpgradeFacility(fac.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#2DD4BF] disabled:bg-emerald-500/25 disabled:text-emerald-200 text-black text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        {maxed ? "Max ✓" : "Upgrade"}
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
