"use client";

import React, { useEffect, useState } from "react";
import { X, Ticket, Heart, Home, Compass, CheckCircle2, RotateCw, Trash2, Undo2 } from "lucide-react";
import {
  FURNITURE_CATALOG,
  HOME_STYLES,
  PARK_RIDES,
  PET_CATALOG,
  type ExpeditionSiteDef,
  type OwnedPet,
  type ParkRideDef,
  type PlacedFurniture,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

export type Phase8Tab = "park" | "pets" | "home" | "caves";

interface Phase8HubModalProps {
  initialTab?: Phase8Tab;
  coins: number;
  tickets: number;
  pets: OwnedPet[];
  activePetUid: string | null;
  homeStyleId: string;
  ownedHomeStyles: string[];
  wallColor: string;
  furniture: PlacedFurniture[];
  expeditions: ExpeditionSiteDef[];
  openedChestIds: string[];
  onRideComplete: (ride: ParkRideDef, tickets: number, coins: number, xp: number) => void;
  onAdoptPet: (speciesId: string, name: string, cost: number) => void;
  onSetActivePet: (uid: string | null) => void;
  onCarePet: (uid: string, action: "feed" | "play") => void;
  onBuyHomeStyle: (styleId: string, cost: number) => void;
  onChangeWallColor: (color: string) => void;
  onSaveFurniture: (next: PlacedFurniture[]) => void;
  onBuyFurniture: (coinCost: number, ticketCost: number) => boolean;
  onTrackExpedition: (site: ExpeditionSiteDef) => void;
  onClose: () => void;
}

const WALL_SWATCHES = ["#E2E8F0", "#7DD3FC", "#FDE68A", "#E879F9", "#6EE7B7", "#F472B6"];

export function Phase8HubModal({
  initialTab = "park",
  coins,
  tickets,
  pets,
  activePetUid,
  homeStyleId,
  ownedHomeStyles,
  wallColor,
  furniture,
  expeditions,
  openedChestIds,
  onRideComplete,
  onAdoptPet,
  onSetActivePet,
  onCarePet,
  onBuyHomeStyle,
  onChangeWallColor,
  onSaveFurniture,
  onBuyFurniture,
  onTrackExpedition,
  onClose,
}: Phase8HubModalProps) {
  const [tab, setTab] = useState<Phase8Tab>(initialTab);
  const [activeRide, setActiveRide] = useState<ParkRideDef | null>(null);
  const [rideTime, setRideTime] = useState(0);
  const [rideScore, setRideScore] = useState(0);
  const [petNameDraft, setPetNameDraft] = useState("");
  const [selectedFurnId, setSelectedFurnId] = useState<string>("bed");
  const [history, setHistory] = useState<PlacedFurniture[][]>([]);

  useEffect(() => {
    if (!activeRide) return;
    if (rideTime <= 0) {
      const mult = 1 + Math.min(0.6, rideScore * 0.05);
      playSfx("success");
      onRideComplete(
        activeRide,
        Math.round(activeRide.ticketReward * mult),
        Math.round(activeRide.coinReward * mult),
        Math.round(activeRide.xpReward * mult)
      );
      setActiveRide(null);
      setRideScore(0);
      return;
    }
    const id = window.setTimeout(() => setRideTime((t) => t - 1), 1000);
    return () => window.clearTimeout(id);
  }, [activeRide, rideTime, rideScore, onRideComplete]);

  const placeFurnitureAt = (gx: number, gz: number) => {
    const existing = furniture.find((f) => f.gx === gx && f.gz === gz);
    if (existing) {
      setHistory((h) => [...h.slice(-8), furniture]);
      onSaveFurniture(furniture.map((f) => (f.uid === existing.uid ? { ...f, rot: (f.rot + 1) % 4 } : f)));
      playSfx("click");
      return;
    }
    const def = FURNITURE_CATALOG.find((d) => d.id === selectedFurnId);
    if (!def) return;
    if (!onBuyFurniture(def.coinCost, def.ticketCost)) return;
    setHistory((h) => [...h.slice(-8), furniture]);
    onSaveFurniture([
      ...furniture,
      { uid: `f_${Date.now()}_${gx}_${gz}`, itemId: def.id, gx, gz, rot: 0 },
    ]);
    playSfx("collect");
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#0B0D1D] border-2 border-[#E879F9] max-w-4xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.88)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#F5D0FE]">
              Lunar Amusement Park, Pets, Home &amp; Caves
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              🪙 {coins} Coins • 🎟️ {tickets} Park Tickets • 🐾 {pets.length} Pets • 💎 {openedChestIds.length}/{expeditions.length} Caves
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Phase 8 Hub"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "park" as const, label: "Amusement Park", icon: Ticket },
            { id: "pets" as const, label: "Pet World", icon: Heart },
            { id: "home" as const, label: "My Moon Home", icon: Home },
            { id: "caves" as const, label: "Hidden Caves", icon: Compass },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSfx("click");
                setTab(t.id);
              }}
              className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold uppercase flex items-center gap-1.5 ${
                tab === t.id
                  ? "bg-[#E879F9] text-[#1E1033] border-white"
                  : "bg-[#151830] text-white/80 border-white/15 hover:border-white/40"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: AMUSEMENT PARK (10 INTERACTIVE RIDES) */}
        {tab === "park" && (
          <div className="space-y-3">
            {activeRide ? (
              <div className="p-6 rounded-2xl bg-[#1E1033] border-2 border-[#FACC15] text-center space-y-4">
                <p className="text-5xl animate-bounce">{activeRide.emoji}</p>
                <h3 className="font-display text-2xl font-bold text-white">{activeRide.name}</h3>
                <p className="text-sm font-mono text-[#FCD34D]">
                  ⏱ {rideTime}s left • Thrill Boost Score: {rideScore}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    playSfx("jump");
                    setRideScore((s) => s + 1);
                  }}
                  className="px-7 py-3 rounded-full bg-[#FACC15] hover:bg-[#FDE047] text-[#212121] font-display font-bold uppercase text-sm active:scale-90 transition-transform"
                >
                  🚀 TAP TO BOOST &amp; CHEER!
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {PARK_RIDES.map((ride) => (
                  <div
                    key={ride.id}
                    className="p-3.5 rounded-2xl bg-[#151830] border border-white/15 flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{ride.emoji}</span>
                        <span className="text-[10px] font-mono text-[#FCD34D]">+{ride.ticketReward} 🎟️</span>
                      </div>
                      <p className="font-display font-bold text-xs text-white mt-1" style={{ color: ride.color }}>
                        {ride.name}
                      </p>
                      <p className="text-[10px] text-[#CBD5E1]">{ride.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        playSfx("success");
                        setActiveRide(ride);
                        setRideTime(ride.durationSec);
                        setRideScore(0);
                      }}
                      className="py-1.5 rounded-xl bg-[#E879F9] hover:bg-[#F0ABFC] text-[#1E1033] font-display font-bold text-[10px] uppercase"
                    >
                      Ride Now ({ride.durationSec}s)
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MOON PET WORLD */}
        {tab === "pets" && (
          <div className="space-y-4">
            {pets.length > 0 && (
              <div className="space-y-2">
                <p className="font-display text-xs font-bold uppercase text-[#86EFAC]">My Adopted Companions</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {pets.map((p) => {
                    const spec = PET_CATALOG.find((s) => s.id === p.speciesId);
                    const isEquipped = activePetUid === p.uid;
                    return (
                      <div key={p.uid} className={`p-3 rounded-xl border-2 flex items-center justify-between gap-2 ${isEquipped ? "bg-[#052E16]/70 border-[#4ADE80]" : "bg-[#151830] border-white/15"}`}>
                        <div>
                          <p className="font-display font-bold text-xs text-white">
                            {spec?.emoji} {p.name} <span className="text-[10px] text-[#FCD34D]">Lv.{p.level}</span>
                          </p>
                          <p className="text-[10px] text-[#CBD5E1]">
                            ❤️ {p.happiness}% • ⚡ {p.energy}% • {spec?.personality}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <button type="button" onClick={() => onCarePet(p.uid, "feed")} className="px-2 py-1 rounded bg-[#22C55E] text-[#052E16] text-[9px] font-bold uppercase">Feed</button>
                          <button type="button" onClick={() => onCarePet(p.uid, "play")} className="px-2 py-1 rounded bg-[#38BDF8] text-[#051021] text-[9px] font-bold uppercase">Play</button>
                          <button type="button" onClick={() => onSetActivePet(isEquipped ? null : p.uid)} className="px-2 py-1 rounded bg-[#FACC15] text-[#212121] text-[9px] font-bold uppercase">
                            {isEquipped ? "Rest" : "Follow"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-display text-xs font-bold uppercase text-[#F472B6]">Adoption Sanctuary</p>
                <input
                  type="text"
                  maxLength={14}
                  value={petNameDraft}
                  onChange={(e) => setPetNameDraft(e.target.value)}
                  placeholder="Optional pet name…"
                  className="px-2.5 py-1 rounded-lg bg-[#151830] border border-white/20 text-xs text-white placeholder:text-white/40"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {PET_CATALOG.map((spec) => (
                  <div key={spec.id} className="p-3 rounded-xl bg-[#151830] border border-white/15 flex flex-col justify-between gap-2">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-2xl">{spec.emoji}</span>
                        <span className="text-[9px] font-mono text-[#FCD34D] uppercase">{spec.rarity}</span>
                      </div>
                      <p className="font-display font-bold text-xs text-white mt-1">{spec.species}</p>
                      <p className="text-[10px] text-[#CBD5E1]">{spec.perk}</p>
                    </div>
                    {spec.caveExclusive ? (
                      <span className="text-[10px] font-display font-bold text-[#C084FC] uppercase">
                        🔍 Hidden Cave Discovery
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < spec.adoptCost}
                        onClick={() => {
                          onAdoptPet(spec.id, petNameDraft.trim() || spec.species.split(" ")[0], spec.adoptCost);
                          setPetNameDraft("");
                        }}
                        className="py-1 rounded-lg bg-[#F472B6] disabled:bg-slate-700 disabled:text-slate-400 text-[#1E1033] font-display font-bold text-[10px] uppercase"
                      >
                        Adopt • 🪙 {spec.adoptCost}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PLAYER-OWNED HOME BUILDER */}
        {tab === "home" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {HOME_STYLES.map((st) => {
                const owned = ownedHomeStyles.includes(st.id);
                const selected = homeStyleId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={!owned && coins < st.cost}
                    onClick={() => onBuyHomeStyle(st.id, owned ? 0 : st.cost)}
                    className={`p-2.5 rounded-xl border-2 text-left transition-all ${
                      selected
                        ? "bg-[#0C4A6E] border-[#7DD3FC]"
                        : "bg-[#151830] border-white/15 hover:border-white/40 disabled:opacity-45"
                    }`}
                  >
                    <p className="font-display font-bold text-xs text-white">
                      {st.emoji} {st.name}
                    </p>
                    <p className="text-[10px] text-[#CBD5E1]">
                      {selected ? "Active Home" : owned ? "Switch (Owned)" : `Buy • 🪙 ${st.cost}`}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Wall Colors */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-display font-bold text-white/80">Wall Theme:</span>
              {WALL_SWATCHES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Wall color ${c}`}
                  onClick={() => onChangeWallColor(c)}
                  className={`w-6 h-6 rounded-full border-2 ${wallColor === c ? "border-white scale-110" : "border-black/40"}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>

            {/* Furniture Picker + Live 5×5 Courtyard Builder */}
            <div className="flex flex-wrap gap-1.5">
              {FURNITURE_CATALOG.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedFurnId(item.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-display font-bold ${
                    selectedFurnId === item.id
                      ? "bg-[#FACC15] text-[#212121] border-white"
                      : "bg-[#151830] text-white/80 border-white/15"
                  }`}
                >
                  {item.emoji} {item.name} ({item.coinCost > 0 ? `${item.coinCost}🪙` : ""}{item.ticketCost > 0 ? ` ${item.ticketCost}🎟️` : ""})
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[#94A3B8]">
                Tap empty tile to place • Tap placed item to rotate 90°! Saved automatically in 3D.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!history.length}
                  onClick={() => {
                    const prev = history[history.length - 1];
                    if (prev) {
                      setHistory((h) => h.slice(0, -1));
                      onSaveFurniture(prev);
                    }
                  }}
                  className="px-2.5 py-1 rounded bg-white/10 disabled:opacity-35 text-white text-[10px] font-bold flex items-center gap-1"
                >
                  <Undo2 className="w-3 h-3" /> Undo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setHistory((h) => [...h.slice(-8), furniture]);
                    onSaveFurniture([]);
                  }}
                  className="px-2.5 py-1 rounded bg-red-500/20 text-red-200 text-[10px] font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3 h-3" /> Clear
                </button>
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5 max-w-md mx-auto bg-[#020617] p-3 rounded-2xl border border-[#7DD3FC]/40">
              {Array.from({ length: 25 }, (_, i) => {
                const gx = i % 5;
                const gz = Math.floor(i / 5);
                const placed = furniture.find((f) => f.gx === gx && f.gz === gz);
                const def = placed ? FURNITURE_CATALOG.find((d) => d.id === placed.itemId) : null;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => placeFurnitureAt(gx, gz)}
                    className="aspect-square rounded-lg border border-white/15 bg-[#111C33] hover:border-[#7DD3FC] flex flex-col items-center justify-center text-xl relative"
                  >
                    {def ? (
                      <>
                        <span>{def.emoji}</span>
                        <span className="text-[8px] text-[#7DD3FC] flex items-center">
                          <RotateCw className="w-2.5 h-2.5" />{placed!.rot * 90}°
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] text-white/20">+</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: PROCEDURAL HIDDEN CAVES & TREASURE JOURNAL */}
        {tab === "caves" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {expeditions.map((site) => {
              const opened = openedChestIds.includes(site.id);
              return (
                <div
                  key={site.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5 ${
                    opened ? "bg-[#052E16]/60 border-[#4ADE80]" : "bg-[#151830] border-[#FACC15]/50"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{site.emoji}</span>
                      <span className="text-[10px] font-mono font-bold text-[#FCD34D] uppercase">{site.rarity}</span>
                    </div>
                    <p className="font-display font-bold text-sm text-white mt-1">{site.name}</p>
                    <p className="text-[11px] text-[#CBD5E1]">
                      Artefact: <strong>{site.artefact}</strong>
                      {site.grantsPetSpeciesId ? " • Unlocks RARE PET!" : ""}
                    </p>
                    <p className="text-[10px] font-mono text-[#86EFAC] mt-1">
                      +{site.rewardCoins} 🪙 • +{site.rewardTickets} 🎟️ • +{site.rewardXp} XP
                    </p>
                  </div>
                  {opened ? (
                    <span className="text-xs font-display font-bold text-[#4ADE80] flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Discovered &amp; Claimed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTrackExpedition(site)}
                      className="py-1.5 rounded-xl bg-[#FACC15] text-[#212121] font-display font-bold text-xs uppercase"
                    >
                      Set Minimap Waypoint →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
