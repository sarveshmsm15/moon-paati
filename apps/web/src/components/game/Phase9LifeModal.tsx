"use client";

import React, { useState } from "react";
import { X, Building2, Camera, Film, Briefcase, CheckCircle2, MapPin, SkipForward, Users } from "lucide-react";
import {
  BUSINESS_CATALOG,
  ENTERABLE_INTERIORS,
  STORY_CHAPTERS,
  WILDLIFE_PHOTO_TARGETS,
  type BusinessState,
  type InteriorDef,
  type StoryChapterDef,
  type WildlifePhotoTarget,
} from "@moon-paati/game-core";
import { playSfx } from "@/lib/audio";

export type LifeTab = "interiors" | "photos" | "story" | "business";

interface Phase9LifeModalProps {
  initialTab?: LifeTab;
  playerPos: { x: number; z: number };
  coins: number;
  photoIds: string[];
  completedChapters: string[];
  businesses: Record<string, BusinessState>;
  onInteriorAction: (action: InteriorDef["actions"][number], intName: string) => void;
  onSnapPhoto: (target: WildlifePhotoTarget) => void;
  onCompleteChapter: (ch: StoryChapterDef) => void;
  onSetWaypoint: (pos: [number, number, number], label: string) => void;
  onBusinessBuyOrUpgrade: (bizId: string, cost: number) => void;
  onBusinessHireStaff: (bizId: string, cost: number) => void;
  onCollectAllBusiness: (amount: number) => void;
  onClose: () => void;
}

export function Phase9LifeModal({
  initialTab = "interiors",
  playerPos,
  coins,
  photoIds,
  completedChapters,
  businesses,
  onInteriorAction,
  onSnapPhoto,
  onCompleteChapter,
  onSetWaypoint,
  onBusinessBuyOrUpgrade,
  onBusinessHireStaff,
  onCollectAllBusiness,
  onClose,
}: Phase9LifeModalProps) {
  const [tab, setTab] = useState<LifeTab>(initialTab);
  const [activeInterior, setActiveInterior] = useState<InteriorDef | null>(null);
  const [activeChapter, setActiveChapter] = useState<StoryChapterDef | null>(null);
  const [lineIdx, setLineIdx] = useState(0);

  const totalPayout = BUSINESS_CATALOG.reduce((sum, b) => {
    const st = businesses[b.id] ?? { level: b.baseCost === 0 ? 1 : 0, staff: 0 };
    if (st.level <= 0) return sum;
    return sum + Math.round(b.basePayout * (1 + (st.level - 1) * 0.45 + st.staff * 0.25));
  }, 0);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#080D1C] border-2 border-[#FACC15] max-w-4xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.88)]">
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#FDE68A]">
              Interiors, Wildlife Album, Story &amp; Business Sim
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">
              🪙 {coins} Coins • 📸 {photoIds.length}/{WILDLIFE_PHOTO_TARGETS.length} Photos • 🎬 {completedChapters.length}/{STORY_CHAPTERS.length} Chapters
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Life Hub"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "interiors" as const, label: "Interiors", icon: Building2 },
            { id: "photos" as const, label: "Wildlife Photos", icon: Camera },
            { id: "story" as const, label: "Story Chapters", icon: Film },
            { id: "business" as const, label: "Businesses", icon: Briefcase },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playSfx("click");
                setTab(t.id);
                setActiveInterior(null);
                setActiveChapter(null);
              }}
              className={`px-3.5 py-2 rounded-xl border-2 text-xs font-display font-bold uppercase flex items-center gap-1.5 ${
                tab === t.id
                  ? "bg-[#FACC15] text-[#18100A] border-white"
                  : "bg-[#111932] text-white/80 border-white/15 hover:border-white/40"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ENTERABLE INTERIORS */}
        {tab === "interiors" && !activeInterior && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {ENTERABLE_INTERIORS.map((loc) => (
              <div
                key={loc.id}
                className="p-4 rounded-2xl border-2 flex flex-col justify-between gap-3"
                style={{ backgroundColor: loc.bg, borderColor: `${loc.accent}88` }}
              >
                <div>
                  <span className="text-3xl">{loc.emoji}</span>
                  <p className="font-display font-bold text-sm text-white mt-1">{loc.name}</p>
                  <p className="text-[11px] text-white/75">Host: {loc.hostName} ({loc.hostRole})</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setActiveInterior(loc);
                    }}
                    className="flex-1 py-1.5 rounded-lg font-display font-bold text-[10px] uppercase text-[#0B1021]"
                    style={{ backgroundColor: loc.accent }}
                  >
                    Enter Inside
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetWaypoint(loc.worldPos, loc.name)}
                    className="px-2.5 py-1.5 rounded-lg bg-white/10 text-white text-[10px]"
                    title="Set exterior waypoint"
                  >
                    <MapPin className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "interiors" && activeInterior && (
          <div
            className="p-5 rounded-2xl border-2 space-y-4"
            style={{ backgroundColor: activeInterior.bg, borderColor: activeInterior.accent }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{activeInterior.emoji}</span>
                <div>
                  <h3 className="font-display text-xl font-bold text-white">{activeInterior.name}</h3>
                  <p className="text-xs text-white/80">
                    {activeInterior.hostName}: &ldquo;{activeInterior.hostQuote}&rdquo;
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveInterior(null)}
                className="px-3 py-1 rounded-lg bg-white/15 text-xs font-bold text-white"
              >
                ← Exit
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {activeInterior.actions.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  disabled={coins < act.costCoins}
                  onClick={() => onInteriorAction(act, activeInterior.name)}
                  className="p-4 rounded-xl bg-black/35 hover:bg-black/50 disabled:opacity-45 border border-white/20 text-left space-y-1"
                >
                  <p className="font-display font-bold text-sm text-white">{act.label}</p>
                  <p className="text-[11px] text-[#86EFAC]">{act.rewardText}</p>
                  <p className="text-[10px] font-mono text-[#FCD34D]">
                    {act.costCoins === 0 ? "FREE SERVICE" : `COST: 🪙 ${act.costCoins}`}
                  </p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: WILDLIFE & LANDMARK PHOTOGRAPHY ALBUM */}
        {tab === "photos" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {WILDLIFE_PHOTO_TARGETS.map((t) => {
              const snapped = photoIds.includes(t.id);
              const dist = Math.round(Math.hypot(playerPos.x - t.pos[0], playerPos.z - t.pos[2]));
              const inRange = dist <= t.snapRadius;
              return (
                <div
                  key={t.id}
                  className={`p-3.5 rounded-2xl border-2 flex flex-col justify-between gap-2.5 ${
                    snapped ? "bg-[#052E16]/70 border-[#4ADE80]" : "bg-[#111932] border-white/15"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{t.emoji}</span>
                      <span className="text-[9px] font-mono text-[#FCD34D] uppercase">{dist}m</span>
                    </div>
                    <p className="font-display font-bold text-xs text-white mt-1">{t.name}</p>
                    <p className="text-[10px] text-[#CBD5E1]">{t.locationLabel}</p>
                    <p className="text-[10px] font-mono text-[#86EFAC] mt-1">
                      +{t.rewardCoins} 🪙 • +{t.rewardTickets} 🎟️
                    </p>
                  </div>
                  {snapped ? (
                    <span className="text-[11px] font-bold text-[#4ADE80] flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Captured!
                    </span>
                  ) : inRange ? (
                    <button
                      type="button"
                      onClick={() => onSnapPhoto(t)}
                      className="py-1.5 rounded-lg bg-[#22C55E] text-[#052E16] font-display font-bold text-[10px] uppercase"
                    >
                      📸 Snap Photo!
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetWaypoint(t.pos, `PHOTO: ${t.name}`)}
                      className="py-1.5 rounded-lg bg-[#38BDF8]/25 border border-[#38BDF8]/50 text-[#7DD3FC] font-display font-bold text-[10px] uppercase"
                    >
                      Track ({dist}m)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: SKIPPABLE CINEMATIC STORY CHAPTERS */}
        {tab === "story" && !activeChapter && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STORY_CHAPTERS.map((ch) => {
              const done = completedChapters.includes(ch.id);
              return (
                <div
                  key={ch.id}
                  className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5 ${
                    done ? "bg-[#052E16]/65 border-[#4ADE80]" : "bg-[#111932] border-white/15"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#FCD34D]">
                      <span>CHAPTER {ch.number}</span>
                      <span>{ch.waypointLabel}</span>
                    </div>
                    <p className="font-display font-bold text-sm text-white mt-1">
                      {ch.emoji} {ch.title}
                    </p>
                    <p className="text-[10px] font-mono text-[#86EFAC] mt-1">
                      +{ch.rewardXp} XP • +{ch.rewardCoins} 🪙 • +{ch.rewardTickets} 🎟️
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSfx("click");
                      setActiveChapter(ch);
                      setLineIdx(0);
                    }}
                    className="py-1.5 rounded-xl bg-[#C084FC] hover:bg-[#D8B4FE] text-[#1E1033] font-display font-bold text-xs uppercase"
                  >
                    {done ? "Replay Scene" : "Watch Chapter"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "story" && activeChapter && (
          <div className="p-6 rounded-2xl bg-[#1E1033] border-2 border-[#C084FC] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-[#E9D5FF]">
                CHAPTER {activeChapter.number} • {activeChapter.title}
              </span>
              <button
                type="button"
                onClick={() => {
                  onCompleteChapter(activeChapter);
                  setActiveChapter(null);
                }}
                className="px-3 py-1 rounded-lg bg-white/15 text-xs font-bold text-white flex items-center gap-1"
              >
                <SkipForward className="w-3.5 h-3.5" /> Skip Scene
              </button>
            </div>
            <div
              className="p-5 rounded-xl bg-black/45 border-2 space-y-2"
              style={{ borderColor: activeChapter.lines[lineIdx].color }}
            >
              <p className="text-xs font-display font-bold uppercase" style={{ color: activeChapter.lines[lineIdx].color }}>
                {activeChapter.lines[lineIdx].speaker} • {activeChapter.lines[lineIdx].role}
              </p>
              <p className="text-base sm:text-lg font-medium text-white">
                &ldquo;{activeChapter.lines[lineIdx].thunglish}&rdquo;
              </p>
              <p className="text-xs italic text-[#CBD5E1]">
                ({activeChapter.lines[lineIdx].english})
              </p>
            </div>
            <div className="flex justify-end gap-2">
              {lineIdx + 1 < activeChapter.lines.length ? (
                <button
                  type="button"
                  onClick={() => {
                    playSfx("click");
                    setLineIdx((i) => i + 1);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#FACC15] text-[#18100A] font-display font-bold text-xs uppercase"
                >
                  Next Line →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onCompleteChapter(activeChapter);
                    onSetWaypoint(activeChapter.waypoint, activeChapter.waypointLabel);
                    setActiveChapter(null);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
                >
                  Complete &amp; Set Waypoint
                </button>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: PLAYER-RUN BUSINESS SIM (PET SHOP, HOTEL, GARAGE, DINER) */}
        {tab === "business" && (
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-[#24180F] border-2 border-[#F59E0B] flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display font-bold text-sm text-[#FCD34D]">Business Empire Daily Collection</p>
                <p className="text-xs text-[#FDE68A]">Combined earnings from all owned lunar businesses &amp; staff.</p>
              </div>
              <button
                type="button"
                onClick={() => onCollectAllBusiness(totalPayout)}
                className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase"
              >
                Collect +{totalPayout} 🪙
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {BUSINESS_CATALOG.map((b) => {
                const st = businesses[b.id] ?? { level: b.baseCost === 0 ? 1 : 0, staff: 0 };
                const upgradeCost = st.level === 0 ? b.baseCost : Math.round(65 * st.level);
                const staffCost = 50 + st.staff * 35;
                const estPay = st.level > 0 ? Math.round(b.basePayout * (1 + (st.level - 1) * 0.45 + st.staff * 0.25)) : 0;
                return (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-[#111932] border-2 space-y-2.5"
                    style={{ borderColor: st.level > 0 ? b.color : "#334155" }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-2xl">{b.emoji}</span>
                      <span className="text-[10px] font-mono text-[#FCD34D]">
                        {st.level > 0 ? `LV.${st.level} • ${st.staff} STAFF` : "LOCKED"}
                      </span>
                    </div>
                    <div>
                      <p className="font-display font-bold text-sm text-white">{b.name}</p>
                      <p className="text-[10px] text-[#CBD5E1]">
                        {b.sector} {st.level > 0 ? `• Payout +${estPay} 🪙` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {st.level < 5 && (
                        <button
                          type="button"
                          disabled={coins < upgradeCost}
                          onClick={() => onBusinessBuyOrUpgrade(b.id, upgradeCost)}
                          className="flex-1 py-1.5 rounded-lg bg-[#F59E0B] disabled:bg-slate-700 disabled:text-slate-400 text-[#18100A] font-display font-bold text-[10px] uppercase"
                        >
                          {st.level === 0 ? `Open • ${upgradeCost}` : `Upgrade • ${upgradeCost}`}
                        </button>
                      )}
                      {st.level > 0 && st.staff < 3 && (
                        <button
                          type="button"
                          disabled={coins < staffCost}
                          onClick={() => onBusinessHireStaff(b.id, staffCost)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#38BDF8] disabled:bg-slate-700 disabled:text-slate-400 text-[#051021] font-display font-bold text-[10px] uppercase flex items-center gap-1"
                        >
                          <Users className="w-3 h-3" /> +{staffCost}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
