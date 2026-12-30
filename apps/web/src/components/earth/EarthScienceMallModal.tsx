"use client";

import React, { useState } from "react";
import { CloudRain, FlaskConical, HeartPulse, Lock, ShoppingBag, X } from "lucide-react";
import {
  HOSPITAL_RESCUE_MISSIONS,
  MALL_SMART_ITEMS,
  MONSOON_WEATHER_MISSIONS,
  RESEARCH_LAB_EXPERIMENTS,
  UNDERGROUND_VAULT_PUZZLES,
  type CityScienceAndLifeState,
  type WeatherType,
} from "@moon-paati/game-core";

interface EarthScienceMallModalProps {
  open: boolean;
  scienceState: CityScienceAndLifeState;
  currentWeather: WeatherType;
  onCompleteHospital: (id: string) => void;
  onCompleteLab: (id: string) => void;
  onSolveVault: (id: string, code: string) => string | null;
  onPurchaseMall: (id: string) => void;
  onCompleteWeather: (id: string) => string | null;
  onClose: () => void;
}

export function EarthScienceMallModal({
  open,
  scienceState,
  currentWeather,
  onCompleteHospital,
  onCompleteLab,
  onSolveVault,
  onPurchaseMall,
  onCompleteWeather,
  onClose,
}: EarthScienceMallModalProps) {
  const [tab, setTab] = useState<"hospital" | "labs" | "vault" | "mall" | "weather">("hospital");
  const [vaultCode, setVaultCode] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-science-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
              Science, Medical, Mall &amp; Monsoon
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Science XP: {scienceState.totalScienceXp} • Techs: {scienceState.unlockedTechs.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Science & Mall"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "hospital" as const, label: "Hospital", Icon: HeartPulse },
            { id: "labs" as const, label: "Labs", Icon: FlaskConical },
            { id: "vault" as const, label: "Vault B3", Icon: Lock },
            { id: "mall" as const, label: "Mall", Icon: ShoppingBag },
            { id: "weather" as const, label: "Monsoon", Icon: CloudRain },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setTab(id); setNotice(null); }}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[9px] font-display font-bold uppercase cursor-pointer ${
                tab === id ? "bg-[#38BDF8] text-black" : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
              }`}
            >
              <Icon className="w-3 h-3" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {notice && (
            <div className="p-2.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-[11px]">
              {notice}
            </div>
          )}

          {tab === "hospital" &&
            HOSPITAL_RESCUE_MISSIONS.map((m) => {
              const done = scienceState.completedHospitalIds.includes(m.id);
              return (
                <div key={m.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-rose-300">{m.department}</div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{m.detail}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteHospital(m.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase shrink-0 cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-rose-500 text-white hover:brightness-110"
                    }`}
                  >
                    {done ? "Done ✓" : `+${m.rewardXp} XP`}
                  </button>
                </div>
              );
            })}

          {tab === "labs" &&
            RESEARCH_LAB_EXPERIMENTS.map((e) => {
              const done = scienceState.completedLabIds.includes(e.id);
              return (
                <div key={e.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-sky-300">{e.labName}</div>
                    <div className="font-bold text-white">{e.title}</div>
                    <div className="text-[10px] text-emerald-300">Unlock: {e.techUnlock}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => onCompleteLab(e.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase shrink-0 cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#38BDF8] text-black hover:brightness-110"
                    }`}
                  >
                    {done ? "Researched ✓" : `Run (+${e.rewardXp})`}
                  </button>
                </div>
              );
            })}

          {tab === "vault" &&
            UNDERGROUND_VAULT_PUZZLES.map((p) => {
              const solved = scienceState.solvedVaultIds.includes(p.id);
              return (
                <div key={p.id} className="p-3 rounded-xl bg-[#111726] border border-purple-400/40 space-y-2">
                  <div className="text-[10px] font-bold uppercase text-purple-300">{p.sectorName}</div>
                  <p className="text-[11px] text-white/90">{p.prompt}</p>
                  {solved ? (
                    <div className="p-2 rounded-lg bg-[#22C55E]/15 border border-[#22C55E]/40 text-[#4ADE80] text-[11px]">
                      {p.discoveryNote}
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={vaultCode}
                        onChange={(e) => setVaultCode(e.target.value)}
                        placeholder="Code..."
                        className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/15 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const err = onSolveVault(p.id, vaultCode);
                          setNotice(err);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-purple-500 text-white text-[10px] font-extrabold uppercase cursor-pointer"
                      >
                        Unlock
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

          {tab === "mall" &&
            MALL_SMART_ITEMS.map((item) => {
              const owned = scienceState.purchasedMallItemIds.includes(item.id);
              return (
                <div key={item.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-amber-300">{item.storeName}</div>
                    <div className="font-bold text-white">{item.itemName}</div>
                  </div>
                  <button
                    type="button"
                    disabled={owned}
                    onClick={() => onPurchaseMall(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      owned ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-[#FBBF24] text-black hover:brightness-110"
                    }`}
                  >
                    {owned ? "Owned ✓" : `Buy ₹${item.priceInr}`}
                  </button>
                </div>
              );
            })}

          {tab === "weather" &&
            MONSOON_WEATHER_MISSIONS.map((m) => {
              const done = scienceState.completedWeatherMissionIds.includes(m.id);
              return (
                <div key={m.id} className="p-3 rounded-xl bg-[#111726] border border-white/15 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold uppercase text-cyan-300">
                      Current Weather: {currentWeather.replace("_", " ")}
                    </div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="text-[10px] text-[#BDD6E6]/75">{m.detail}</div>
                  </div>
                  <button
                    type="button"
                    disabled={done}
                    onClick={() => {
                      const err = onCompleteWeather(m.id);
                      setNotice(err);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-extrabold uppercase shrink-0 cursor-pointer ${
                      done ? "bg-[#22C55E]/20 text-[#4ADE80]" : "bg-cyan-400 text-black hover:brightness-110"
                    }`}
                  >
                    {done ? "Synced ✓" : `+${m.rewardXp} XP`}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
