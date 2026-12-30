"use client";

import React, { useState } from "react";
import { Archive, Building, Shield, Wind, Wrench, X } from "lucide-react";
import {
  EQUIPMENT_BLUEPRINTS,
  LUNAR_HABITAT_MODULES,
  OXYGEN_GENERATORS,
  STORAGE_CATALOG,
  SUIT_MODIFICATIONS,
  SUIT_TRIM_COLORS,
  type MoonBatch33State,
} from "@moon-paati/game-core";

interface MoonHabitatSuitModalProps {
  open: boolean;
  state: MoonBatch33State;
  onManufacture: (id: string) => void;
  onEquipSuitMod: (id: string) => void;
  onSetSuitTrim: (hex: string) => void;
  onEquipSlot: (slot: "Tool" | "Visor" | "Utility", itemId: string) => void;
  onConstructHabitat: (id: string) => void;
  onMaintainHabitat: (id: string) => void;
  onRunO2: (id: string) => void;
  onClose: () => void;
}

type Batch33Tab = "manufacture" | "suit" | "storage" | "habitat" | "oxygen";

export function MoonHabitatSuitModal({
  open,
  state,
  onManufacture,
  onEquipSuitMod,
  onSetSuitTrim,
  onEquipSlot,
  onConstructHabitat,
  onMaintainHabitat,
  onRunO2,
  onClose,
}: MoonHabitatSuitModalProps) {
  const [tab, setTab] = useState<Batch33Tab>("manufacture");
  const [storageFilter, setStorageFilter] = useState<"All" | "Equipment" | "Material" | "Consumable">("All");

  if (!open) return null;

  const filteredStorage = STORAGE_CATALOG.filter(
    (item) =>
      state.storedItemIds.includes(item.id) &&
      (storageFilter === "All" || item.category === storageFilter)
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-habitat-suit-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#0EA5E9]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Suit, Storage, Habitats &amp; O2 Grid (Phases 161–165)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Components: {state.researchedComponents} • Habitats: {state.constructedHabitatIds.length}/
              {LUNAR_HABITAT_MODULES.length} • O2 Reserve: {state.oxygenReserve}%
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Habitat & Suit"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "manufacture", label: "Gear" },
              { id: "suit", label: "Suit" },
              { id: "storage", label: "Storage" },
              { id: "habitat", label: "Habitats" },
              { id: "oxygen", label: "O2 Grid" },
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
          {tab === "manufacture" &&
            EQUIPMENT_BLUEPRINTS.map((bp) => {
              const built = state.manufacturedIds.includes(bp.id);
              const canBuild = !built && state.researchedComponents >= bp.componentCost;
              return (
                <div
                  key={bp.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-sky-400" /> {bp.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Slot: {bp.slot} • Cost: {bp.componentCost} Comp • {bp.statSummary}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuild}
                    onClick={() => onManufacture(bp.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      built
                        ? "bg-emerald-500/20 text-emerald-300"
                        : canBuild
                          ? "bg-sky-400 text-black"
                          : "bg-white/10 text-white/40"
                    }`}
                  >
                    {built ? "Built ✓" : "Build"}
                  </button>
                </div>
              );
            })}

          {tab === "suit" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-amber-400/25 space-y-1.5">
                <div className="text-[10px] font-bold uppercase text-amber-300">Spacesuit Trim Finish</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {SUIT_TRIM_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSetSuitTrim(c.hex)}
                      className={`py-1.5 rounded-lg text-[10px] font-bold cursor-pointer border ${
                        state.suitTrimHex === c.hex
                          ? "border-amber-400 bg-amber-400/20 text-white"
                          : "border-white/10 bg-black/30 text-[#BDD6E6]"
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
              {SUIT_MODIFICATIONS.map((mod) => {
                const equipped = state.equippedSuitModId === mod.id;
                return (
                  <div
                    key={mod.id}
                    className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5 text-sky-400" /> {mod.name}
                      </div>
                      <div className="text-[10px] text-[#BDD6E6]/75">
                        {mod.bonus} • Tradeoff: {mod.tradeoff}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEquipSuitMod(mod.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                        equipped ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                      }`}
                    >
                      {equipped ? "Equipped ✓" : "Equip"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "storage" && (
            <div className="space-y-2.5">
              <div className="flex gap-1">
                {(["All", "Equipment", "Material", "Consumable"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setStorageFilter(cat)}
                    className={`px-2 py-1 rounded text-[10px] font-bold cursor-pointer ${
                      storageFilter === cat ? "bg-sky-400 text-black" : "bg-[#111726] text-[#BDD6E6]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {filteredStorage.map((item) => (
                <div
                  key={item.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Archive className="w-3.5 h-3.5 text-amber-400" /> {item.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/70">
                      {item.category} • {item.weightKg} kg
                    </div>
                  </div>
                  {item.category === "Equipment" && (
                    <button
                      type="button"
                      onClick={() => onEquipSlot("Tool", item.id)}
                      className="px-2 py-1 rounded bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                    >
                      {state.equippedSlots.Tool === item.id ? "Slotted ✓" : "Slot"}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === "habitat" &&
            LUNAR_HABITAT_MODULES.map((h) => {
              const built = state.constructedHabitatIds.includes(h.id);
              const integrity = state.habitatIntegrity[h.id] ?? 100;
              return (
                <div
                  key={h.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5 text-emerald-400" /> {h.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      O2 Demand: {h.o2Demand}/cycle • Integrity: {integrity}%
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {!built ? (
                      <button
                        type="button"
                        onClick={() => onConstructHabitat(h.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-emerald-400 text-black cursor-pointer"
                      >
                        Construct
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onMaintainHabitat(h.id)}
                        className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 cursor-pointer"
                      >
                        {integrity < 100 ? "Maintain" : "Online ✓"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

          {tab === "oxygen" &&
            OXYGEN_GENERATORS.map((g) => (
              <div
                key={g.id}
                className="p-3 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Wind className="w-3.5 h-3.5 text-cyan-400" /> {g.name}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">Output: +{g.o2OutputPerCycle}% O2 Reserve</div>
                </div>
                <button
                  type="button"
                  onClick={() => onRunO2(g.id)}
                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase bg-cyan-400 text-black cursor-pointer"
                >
                  Distribute O2
                </button>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
