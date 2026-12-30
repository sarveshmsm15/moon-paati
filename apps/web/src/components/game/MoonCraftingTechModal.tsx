"use client";

import React, { useState } from "react";
import { Atom, Cpu, FlaskConical, Hammer, Pickaxe, X } from "lucide-react";
import {
  ADVANCED_CRAFTING_RECIPES,
  EXTRACTOR_MACHINES,
  LAB_EXPERIMENTS,
  MINERAL_REFINING_RECIPES,
  TECH_TREE_NODES,
  type MoonBatch32State,
} from "@moon-paati/game-core";

interface MoonCraftingTechModalProps {
  open: boolean;
  state: MoonBatch32State;
  onToggleExtractor: (id: string) => void;
  onHarvestExtractor: (id: string) => void;
  onMaintainExtractor: (id: string) => void;
  onCraftItem: (id: string) => void;
  onRefineMineral: (id: string) => void;
  onUnlockTech: (id: string) => void;
  onRunExperiment: (id: string) => void;
  onClose: () => void;
}

type Batch32Tab = "extractors" | "crafting" | "refining" | "tech" | "experiments";

export function MoonCraftingTechModal({
  open,
  state,
  onToggleExtractor,
  onHarvestExtractor,
  onMaintainExtractor,
  onCraftItem,
  onRefineMineral,
  onUnlockTech,
  onRunExperiment,
  onClose,
}: MoonCraftingTechModalProps) {
  const [tab, setTab] = useState<Batch32Tab>("extractors");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-crafting-tech-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#10B981]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              Extraction, Crafting &amp; Tech Tree (Phases 156–160)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              RP: {state.researchPoints} • Cerium: {state.refinedCerium} • Wafer: {state.siliconWafer} • Tech:{" "}
              {state.unlockedTechIds.length}/{TECH_TREE_NODES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Crafting & Tech"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "extractors", label: "Extractors" },
              { id: "crafting", label: "Crafting" },
              { id: "refining", label: "Minerals" },
              { id: "tech", label: "Tech Tree" },
              { id: "experiments", label: "Labs" },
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
          {tab === "extractors" &&
            EXTRACTOR_MACHINES.map((m) => {
              const active = state.activeExtractorIds.includes(m.id);
              const wear = state.extractorWearPct[m.id] ?? 0;
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Pickaxe className="w-3.5 h-3.5 text-emerald-400" /> {m.name}
                    </div>
                    <span className="text-[10px] font-mono text-[#BDD6E6]/80">
                      Stored: {state[m.outputResource]}/{m.capacity} • Wear: {wear}%
                    </span>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleExtractor(m.id)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        active ? "bg-emerald-500/20 text-emerald-300" : "bg-white/10 text-[#BDD6E6]"
                      }`}
                    >
                      {active ? "Active ✓" : "Start"}
                    </button>
                    <button
                      type="button"
                      disabled={!active}
                      onClick={() => onHarvestExtractor(m.id)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-amber-400 text-black cursor-pointer disabled:opacity-40"
                    >
                      Harvest
                    </button>
                    <button
                      type="button"
                      onClick={() => onMaintainExtractor(m.id)}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-sky-400 text-black cursor-pointer"
                    >
                      Maintain
                    </button>
                  </div>
                </div>
              );
            })}

          {tab === "crafting" &&
            ADVANCED_CRAFTING_RECIPES.map((r) => {
              const techOk = !r.requiredTechId || state.unlockedTechIds.includes(r.requiredTechId);
              const matsOk =
                state.refinedCerium >= r.requiresRefinedCerium &&
                state.siliconWafer >= r.requiresSiliconWafer;
              const crafted = state.craftedItemIds.includes(r.id);
              return (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Hammer className="w-3.5 h-3.5 text-amber-400" /> {r.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {r.craftTimeSec}s • Cerium: {r.requiresRefinedCerium}, Wafer: {r.requiresSiliconWafer}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!techOk || !matsOk}
                    onClick={() => onCraftItem(r.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      crafted
                        ? "bg-emerald-500/20 text-emerald-300"
                        : techOk && matsOk
                          ? "bg-amber-400 text-black"
                          : "bg-white/10 text-white/40"
                    }`}
                  >
                    {crafted ? "Crafted ✓" : "Craft"}
                  </button>
                </div>
              );
            })}

          {tab === "refining" &&
            MINERAL_REFINING_RECIPES.map((r) => {
              const canRefine = state[r.inputKey] >= r.inputAmount;
              return (
                <div
                  key={r.id}
                  className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Atom className="w-3.5 h-3.5 text-cyan-400" /> {r.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Available: {state[r.inputKey]} • Needs {r.inputAmount} → +{r.outputAmount}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canRefine}
                    onClick={() => onRefineMineral(r.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      canRefine ? "bg-cyan-400 text-black" : "bg-white/10 text-white/40"
                    }`}
                  >
                    Refine Mineral
                  </button>
                </div>
              );
            })}

          {tab === "tech" &&
            TECH_TREE_NODES.map((t) => {
              const unlocked = state.unlockedTechIds.includes(t.id);
              const prereqOk = !t.prereqId || state.unlockedTechIds.includes(t.prereqId);
              const canUnlock = !unlocked && prereqOk && state.researchPoints >= t.researchCost;
              return (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-sky-400" /> {t.name} ({t.branch})
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Cost: {t.researchCost} RP • {t.benefit}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canUnlock}
                    onClick={() => onUnlockTech(t.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      unlocked
                        ? "bg-emerald-500/20 text-emerald-300"
                        : canUnlock
                          ? "bg-sky-400 text-black"
                          : "bg-white/10 text-white/40"
                    }`}
                  >
                    {unlocked ? "Researched ✓" : "Research"}
                  </button>
                </div>
              );
            })}

          {tab === "experiments" &&
            LAB_EXPERIMENTS.map((exp) => {
              const done = state.completedExperimentIds.includes(exp.id);
              return (
                <div
                  key={exp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <FlaskConical className="w-3.5 h-3.5 text-purple-400" /> {exp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {exp.instrument} • +{exp.researchGain} RP
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onRunExperiment(exp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      done ? "bg-emerald-500/20 text-emerald-300" : "bg-purple-400 text-black"
                    }`}
                  >
                    {done ? "Logged ✓" : "Run Lab"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
