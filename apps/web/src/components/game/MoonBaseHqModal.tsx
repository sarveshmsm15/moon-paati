"use client";

import React, { useState } from "react";
import { Building2, FlaskConical, Factory, Home, Wrench, X } from "lucide-react";
import {
  HQ_MODULES,
  LAB_UPGRADES,
  PROCESSING_RECIPES,
  QUARTERS_ITEMS,
  QUARTERS_THEMES,
  WORKSHOP_PROJECTS,
  type MoonBatch31State,
} from "@moon-paati/game-core";

interface MoonBaseHqModalProps {
  open: boolean;
  state: MoonBatch31State;
  onExpandHq: (id: string) => void;
  onUpgradeLab: (id: string) => void;
  onPlaceQuartersItem: (id: string) => void;
  onSetQuartersTheme: (hex: string) => void;
  onAssembleProject: (id: string) => void;
  onProcessMaterial: (id: string) => void;
  onClose: () => void;
}

type Batch31Tab = "hq" | "labs" | "quarters" | "workshop" | "refinery";

export function MoonBaseHqModal({
  open,
  state,
  onExpandHq,
  onUpgradeLab,
  onPlaceQuartersItem,
  onSetQuartersTheme,
  onAssembleProject,
  onProcessMaterial,
  onClose,
}: MoonBaseHqModalProps) {
  const [tab, setTab] = useState<Batch31Tab>("hq");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-hq-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Wildarion HQ &amp; Base Building (Phases 151–155)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              HQ Wings: {state.expandedHqIds.length}/{HQ_MODULES.length} • Alloy: {state.titaniumAlloy} • Lab Cap:{" "}
              {state.researchCapacity}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Wildarion HQ"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "hq", label: "Space HQ" },
              { id: "labs", label: "Labs" },
              { id: "quarters", label: "Quarters" },
              { id: "workshop", label: "Workshop" },
              { id: "refinery", label: "Refinery" },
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
          {tab === "hq" &&
            HQ_MODULES.map((m) => {
              const active = state.expandedHqIds.includes(m.id);
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-sky-400" /> {m.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Lead: {m.lead} • {m.benefit}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={active}
                    onClick={() => onExpandHq(m.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      active ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-500 text-black"
                    }`}
                  >
                    {active ? "Expanded ✓" : "Expand"}
                  </button>
                </div>
              );
            })}

          {tab === "labs" &&
            LAB_UPGRADES.map((lab) => {
              const installed = state.installedLabIds.includes(lab.id);
              return (
                <div
                  key={lab.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-cyan-400" /> {lab.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      +{lab.capacityBonus} Cap • Unlocks {lab.unlocks}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={installed}
                    onClick={() => onUpgradeLab(lab.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      installed ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {installed ? "Upgraded ✓" : "Upgrade"}
                  </button>
                </div>
              );
            })}

          {tab === "quarters" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/25 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1.5">
                  <Home className="w-3.5 h-3.5" /> Habitat Accent Lighting
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {QUARTERS_THEMES.map((th) => (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() => onSetQuartersTheme(th.hex)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                        state.quartersThemeHex === th.hex
                          ? "border-amber-400 bg-amber-400/20 text-white"
                          : "border-white/10 bg-black/30 text-[#BDD6E6]"
                      }`}
                    >
                      {th.name}
                    </button>
                  ))}
                </div>
              </div>
              {QUARTERS_ITEMS.map((item) => {
                const placed = state.placedQuartersIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white">{item.name}</div>
                      <div className="text-[10px] text-[#BDD6E6]/70">{item.category}</div>
                    </div>
                    <button
                      type="button"
                      disabled={placed}
                      onClick={() => onPlaceQuartersItem(item.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        placed ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                      }`}
                    >
                      {placed ? "Placed ✓" : "Place"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "workshop" &&
            WORKSHOP_PROJECTS.map((p) => {
              const built = state.assembledProjectIds.includes(p.id);
              const canBuild = !built && state.titaniumAlloy >= p.alloyCost;
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-amber-400" /> {p.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Cost: {p.alloyCost} Titanium Alloy • {p.stageBonus}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuild}
                    onClick={() => onAssembleProject(p.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      built
                        ? "bg-emerald-500/20 text-emerald-300"
                        : canBuild
                          ? "bg-amber-400 text-black"
                          : "bg-white/10 text-white/40"
                    }`}
                  >
                    {built ? "Assembled ✓" : "Assemble"}
                  </button>
                </div>
              );
            })}

          {tab === "refinery" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/25 grid grid-cols-3 gap-2 text-center font-mono text-[10px]">
                <div>Regolith: {state.rawRegolith}</div>
                <div>Ice: {state.rawIce}</div>
                <div>Crystal: {state.rawCrystal}</div>
              </div>
              {PROCESSING_RECIPES.map((r) => {
                const canRefine = state[r.inputKey] >= r.inputAmount;
                return (
                  <div
                    key={r.id}
                    className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Factory className="w-3.5 h-3.5 text-emerald-400" /> {r.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        Input: {r.inputAmount} → Output: +{r.outputAmount}
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!canRefine}
                      onClick={() => onProcessMaterial(r.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        canRefine ? "bg-emerald-400 text-black" : "bg-white/10 text-white/40"
                      }`}
                    >
                      Refine
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
