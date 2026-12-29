"use client";

import React, { useEffect, useState } from "react";
import { Sprout, Droplets, X, Sparkles, CheckCircle2 } from "lucide-react";
import type { CharacterAbility } from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

export interface HydroSlot {
  id: number;
  cropId: string | null;
  plantedAt: number;
  growMs: number;
  watered: boolean;
}

interface CropDef {
  id: string;
  itemId: string;
  name: string;
  emoji: string;
  growSeconds: number;
  yieldQty: number;
  xp: number;
  color: string;
}

const CROPS: CropDef[] = [
  { id: "rice", itemId: "starlight_rice", name: "Starlight Rice", emoji: "🌾", growSeconds: 10, yieldQty: 2, xp: 30, color: "#FDE68A" },
  { id: "curry", itemId: "moon_curry_leaves", name: "Curry Leaves", emoji: "🌿", growSeconds: 8, yieldQty: 2, xp: 25, color: "#4ADE80" },
  { id: "onion", itemId: "crater_onion", name: "Crater Onion", emoji: "🧅", growSeconds: 9, yieldQty: 2, xp: 30, color: "#FDBA74" },
  { id: "tomato", itemId: "crater_tomato", name: "Crater Tomato", emoji: "🍅", growSeconds: 12, yieldQty: 2, xp: 35, color: "#F87171" },
  { id: "chili", itemId: "green_chili", name: "Green Chili", emoji: "🌶️", growSeconds: 11, yieldQty: 2, xp: 35, color: "#22C55E" },
  { id: "beans", itemId: "roasted_moon_beans", name: "Moon Beans", emoji: "🫘", growSeconds: 14, yieldQty: 2, xp: 45, color: "#A16207" },
  { id: "pepper", itemId: "cosmic_pepper", name: "Cosmic Pepper", emoji: "✨", growSeconds: 16, yieldQty: 1, xp: 60, color: "#C084FC" },
];

interface GreenhouseModalProps {
  slots: HydroSlot[];
  ability: CharacterAbility;
  onUpdateSlots: (next: HydroSlot[]) => void;
  onHarvest: (itemId: string, qty: number, xp: number, cropName: string) => void;
  onIrrigateAll: () => void;
  onClose: () => void;
}

export function GreenhouseModal({
  slots,
  ability,
  onUpdateSlots,
  onHarvest,
  onIrrigateAll,
  onClose,
}: GreenhouseModalProps) {
  const [selectedCropId, setSelectedCropId] = useState<string>("rice");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 300);
    return () => window.clearInterval(id);
  }, []);

  const speedFactor = ability.id === "kavya" ? 0.6 : ability.id === "ananya" ? 0.78 : 1.0;

  const plantSlot = (slotId: number) => {
    const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
    playSfx("collect");
    const next = slots.map((s) =>
      s.id === slotId
        ? { ...s, cropId: crop.id, plantedAt: Date.now(), growMs: Math.round(crop.growSeconds * 1000 * speedFactor), watered: false }
        : s
    );
    onUpdateSlots(next);
  };

  const waterSlot = (slotId: number) => {
    playSfx("click");
    const next = slots.map((s) =>
      s.id === slotId && !s.watered
        ? { ...s, watered: true, growMs: Math.round(s.growMs * 0.58) }
        : s
    );
    onUpdateSlots(next);
  };

  const harvestSlot = (slotId: number) => {
    const slot = slots.find((s) => s.id === slotId);
    if (!slot || !slot.cropId) return;
    const crop = CROPS.find((c) => c.id === slot.cropId);
    if (!crop) return;
    const bonus = Math.random() < ability.gatherDoubleChance ? 1 : 0;
    onHarvest(crop.itemId, crop.yieldQty + bonus, crop.xp, crop.name);
    onUpdateSlots(slots.map((s) => (s.id === slotId ? { ...s, cropId: null, plantedAt: 0, growMs: 0, watered: false } : s)));
  };

  const irrigateAll = () => {
    playSfx("success");
    onIrrigateAll();
    onUpdateSlots(
      slots.map((s) =>
        s.cropId && !s.watered
          ? { ...s, watered: true, growMs: Math.round(s.growMs * 0.58) }
          : s
      )
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#071A14] border-2 border-[#4ADE80] max-w-2xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 sm:p-6 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#86EFAC] flex items-center gap-2">
              <Sprout className="w-5 h-5 text-[#4ADE80]" /> Lunar Hydroponic Greenhouse
            </h2>
            <p className="text-[11px] text-[#BBF7D0]/80">
              {ability.emoji} {ability.name} • {speedFactor < 1 ? `${Math.round((1 - speedFactor) * 100)}% faster growth!` : "Water crops to boost growth speed!"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Greenhouse"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Seed Picker */}
        <div className="flex flex-wrap items-center gap-2">
          {CROPS.map((crop) => (
            <button
              key={crop.id}
              type="button"
              onClick={() => setSelectedCropId(crop.id)}
              className={`px-3 py-1.5 rounded-xl border-2 text-xs font-display font-bold flex items-center gap-1.5 transition-all ${
                selectedCropId === crop.id
                  ? "border-[#4ADE80] bg-[#14532D] text-white"
                  : "border-white/15 bg-[#0C261D] text-white/75 hover:border-white/40"
              }`}
            >
              <span>{crop.emoji}</span>
              <span>{crop.name}</span>
              <span className="text-[10px] text-[#86EFAC]">({Math.round(crop.growSeconds * speedFactor)}s)</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              const crop = CROPS.find((c) => c.id === selectedCropId) ?? CROPS[0];
              playSfx("collect");
              onUpdateSlots(
                slots.map((s) =>
                  !s.cropId
                    ? { ...s, cropId: crop.id, plantedAt: Date.now(), growMs: Math.round(crop.growSeconds * 1000 * speedFactor), watered: false }
                    : s
                )
              );
            }}
            className="ml-auto px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-[11px] font-bold text-emerald-200 cursor-pointer"
          >
            🌱 Plant Empty Bays
          </button>
        </div>

        {/* 6 Interactive Hydroponic Bays */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {slots.map((slot) => {
            const crop = slot.cropId ? CROPS.find((c) => c.id === slot.cropId) : null;
            const elapsed = slot.cropId ? now - slot.plantedAt : 0;
            const pct = slot.cropId && slot.growMs > 0 ? Math.min(100, Math.round((elapsed / slot.growMs) * 100)) : 0;
            const ready = Boolean(crop && pct >= 100);
            const remainSec = crop ? Math.max(0, Math.ceil((slot.growMs - elapsed) / 1000)) : 0;

            return (
              <div
                key={slot.id}
                className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-2.5 min-h-[138px] ${
                  ready
                    ? "bg-[#14532D]/70 border-[#4ADE80]"
                    : crop
                      ? "bg-[#0B231B] border-[#38BDF8]/50"
                      : "bg-[#0A1F18] border-white/15"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-white/60">BAY #{slot.id}</span>
                  {slot.watered && !ready && (
                    <span className="text-[10px] text-[#38BDF8] font-bold flex items-center gap-0.5">
                      <Droplets className="w-3 h-3" /> Boosted
                    </span>
                  )}
                </div>

                {!crop ? (
                  <button
                    type="button"
                    onClick={() => plantSlot(slot.id)}
                    className="my-auto py-3 rounded-xl border-2 border-dashed border-[#4ADE80]/50 hover:border-[#4ADE80] hover:bg-[#14532D]/40 text-xs font-display font-bold uppercase text-[#86EFAC]"
                  >
                    + Plant Seed
                  </button>
                ) : (
                  <>
                    <div className="text-center">
                      <span className={`text-3xl inline-block ${ready ? "animate-bounce" : ""}`}>{crop.emoji}</span>
                      <p className="text-xs font-bold text-white mt-0.5">{crop.name}</p>
                    </div>
                    <div className="w-full h-2 rounded-full bg-black/50 overflow-hidden">
                      <div
                        className="h-full transition-all duration-200"
                        style={{ width: `${pct}%`, backgroundColor: ready ? "#4ADE80" : "#38BDF8" }}
                      />
                    </div>
                    {ready ? (
                      <button
                        type="button"
                        onClick={() => harvestSlot(slot.id)}
                        className="py-1.5 rounded-xl bg-[#4ADE80] hover:bg-[#86EFAC] text-[#052E16] text-[11px] font-display font-bold uppercase flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Harvest +{crop.yieldQty}
                      </button>
                    ) : !slot.watered ? (
                      <button
                        type="button"
                        onClick={() => waterSlot(slot.id)}
                        className="py-1.5 rounded-xl bg-[#0284C7] hover:bg-[#38BDF8] text-white text-[11px] font-display font-bold uppercase flex items-center justify-center gap-1"
                      >
                        <Droplets className="w-3.5 h-3.5" /> Water ({remainSec}s)
                      </button>
                    ) : (
                      <p className="text-center text-[10px] font-mono text-[#7DD3FC]">Growing… {remainSec}s</p>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-white/10">
          <button
            type="button"
            onClick={irrigateAll}
            className="px-4 py-2 rounded-xl bg-[#0284C7] hover:bg-[#38BDF8] text-white font-display font-bold text-xs uppercase flex items-center gap-1.5"
          >
            <Droplets className="w-4 h-4" /> Irrigate All Bays
          </button>
          <span className="text-[10px] text-[#86EFAC] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Rare Cosmic Pepper grows faster when watered!
          </span>
        </div>
      </div>
    </div>
  );
}
