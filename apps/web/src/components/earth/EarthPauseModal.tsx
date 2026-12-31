"use client";

import React from "react";
import Link from "next/link";
import {
  BookOpen,
  Bus,
  Coffee,
  Globe2,
  LogOut,
  Pause,
  Play,
  Rocket,
  Settings,
  X,
} from "lucide-react";

interface EarthPauseModalProps {
  open: boolean;
  regionName: string;
  totalCollected500: number;
  totalRequired500: number;
  onResume: () => void;
  onOpenMap: () => void;
  onOpenSettings: () => void;
  onOpenExpedition: () => void;
  onOpenJournal: () => void;
  onOpenFood: () => void;
  onOpenBus: () => void;
}

export function EarthPauseModal({
  open,
  regionName,
  totalCollected500,
  totalRequired500,
  onResume,
  onOpenMap,
  onOpenSettings,
  onOpenExpedition,
  onOpenJournal,
  onOpenFood,
  onOpenBus,
}: EarthPauseModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-3">
      <div
        data-testid="earth-pause-modal"
        className="w-full max-w-sm bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3">
          <div className="flex items-center gap-2">
            <Pause className="w-4 h-4 text-[#38BDF8]" />
            <div>
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8]">
                Game Paused
              </h3>
              <p className="text-[10px] font-mono text-[#BDD6E6]/70">{regionName} • Earth World</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Resume game"
            onClick={onResume}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-2">
          <button
            type="button"
            data-testid="earth-resume-btn"
            onClick={onResume}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#22C55E] to-[#16A34A] hover:brightness-110 text-white font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <Play className="w-4 h-4" /> Resume Adventure
          </button>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenMap();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Globe2 className="w-4 h-4 text-[#38BDF8]" /> India Atlas
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenSettings();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#FBBF24]" /> Settings
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenExpedition();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Rocket className="w-4 h-4 text-amber-400" /> {totalCollected500}/{totalRequired500} Parts
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenJournal();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 text-violet-400" /> Journal
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenFood();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Coffee className="w-4 h-4 text-orange-400" /> Chai &amp; Food
            </button>
            <button
              type="button"
              onClick={() => {
                onResume();
                onOpenBus();
              }}
              className="px-3 py-2 rounded-xl bg-[#111726] hover:bg-white/10 border border-white/15 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <Bus className="w-4 h-4 text-cyan-400" /> City Bus
            </button>
          </div>

          <div className="pt-2 border-t border-white/10 grid grid-cols-3 gap-1.5">
            <Link
              href="/campaign"
              className="py-2 rounded-xl bg-amber-400/20 border border-amber-400/45 hover:bg-amber-400/35 text-amber-200 text-[10px] font-orbitron font-bold uppercase tracking-wider flex items-center justify-center gap-1"
            >
              Launch Pad
            </Link>
            <Link
              href="/play?mode=solo"
              className="py-2 rounded-xl bg-gradient-to-r from-[#3b82f6] to-[#a855f7] hover:brightness-110 text-white text-[10px] font-orbitron font-bold uppercase tracking-wider flex items-center justify-center gap-1"
            >
              <Rocket className="w-3 h-3" /> Moon
            </Link>
            <Link
              href="/profile"
              className="py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[10px] font-orbitron font-bold uppercase tracking-wider flex items-center justify-center gap-1"
            >
              <LogOut className="w-3 h-3" /> Exit
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
