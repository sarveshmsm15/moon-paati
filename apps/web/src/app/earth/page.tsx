"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { EARTH_STORY_OBJECTIVES } from "@/components/earth/EarthWorldScene";
import { Heart, Award, ArrowRight, Rocket } from "lucide-react";

const EarthWorldScene = dynamic(() => import("@/components/earth/EarthWorldScene"), {
  ssr: false,
});

export default function EarthStoryPage() {
  const [loadingPct, setLoadingPct] = useState(0);
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(1);
  const [certEarned, setCertEarned] = useState(false);
  const [pos, setPos] = useState({ x: 0, z: 6 });
  const [touchMove, setTouchMove] = useState({ x: 0, z: 0 });
  const [touchJump, setTouchJump] = useState(false);
  const [dialogue, setDialogue] = useState<{
    speaker: string;
    title: string;
    text: string;
    stepNum: number;
  } | null>({
    speaker: "REX",
    title: "Chapter 1 • Earth City",
    text: "I'm Rex — astronaut candidate for Wildarion Spaces. Meet LOSH at Love Park ahead, explore Earth City, and report to Dr. Mitu at Research Park!",
    stepNum: 0,
  });

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("moonpaati_earth_rex_v1") ??
          localStorage.getItem("moonpaati_earth_losh_v1") ??
          "null"
      );
      if (saved?.step) setStep(saved.step);
      if (saved?.certEarned) setCertEarned(true);
    } catch {
      // ignore
    }
    const timer = setInterval(() => {
      setLoadingPct((p) => {
        if (p >= 100) {
          clearInterval(timer);
          return 100;
        }
        return p + 12;
      });
    }, 85);
    return () => clearInterval(timer);
  }, []);

  const currentObj = EARTH_STORY_OBJECTIVES[Math.min(step - 1, EARTH_STORY_OBJECTIVES.length - 1)];
  const dist = Math.round(Math.hypot(pos.x - currentObj.pos[0], pos.z - currentObj.pos[2]));
  const district =
    pos.z < -125
      ? "Spaceport Launch Pad"
      : pos.z < -95
        ? "Wildarion Research Park"
        : pos.x > 25
          ? "Commercial & Cafe District"
          : pos.x < -25
            ? "Civic & Medical District"
            : "Love Park Plaza";

  const handleReach = (reachedStep: number) => {
    if (reachedStep !== step) return;
    const obj = EARTH_STORY_OBJECTIVES[reachedStep - 1];
    setDialogue({
      speaker: obj.speaker,
      title: obj.title,
      text: obj.dialogue,
      stepNum: reachedStep,
    });
    const nextStep = Math.min(EARTH_STORY_OBJECTIVES.length, step + 1);
    const earned = reachedStep >= EARTH_STORY_OBJECTIVES.length;
    setStep(nextStep);
    if (earned) setCertEarned(true);
    try {
      localStorage.setItem("moonpaati_earth_rex_v1", JSON.stringify({ step: nextStep, certEarned: earned || certEarned }));
    } catch {
      // ignore
    }
  };

  // Cinematic AAA Intro Title Card & Smooth Loading Screen
  if (!ready) {
    return (
      <div className="fixed inset-0 bg-[#040714] text-white flex flex-col items-center justify-center p-6 overflow-hidden">
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background: "radial-gradient(circle at 50% 42%, rgba(236,72,153,0.42), rgba(56,189,248,0.22) 38%, rgba(4,7,20,1) 75%)",
          }}
        />
        <div className="relative z-10 max-w-xl text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-500/20 border border-pink-400/50 text-[10px] font-bold uppercase tracking-[0.22em] text-pink-200">
            <Heart className="w-3 h-3 fill-pink-400 text-pink-400" /> Chapter 1 • Earth • Gravity 1.0G
          </div>
          <h1 className="text-4xl sm:text-6xl font-black italic uppercase tracking-tight leading-none">
            MOON <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-amber-300 to-sky-400">PAATI</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-white/85">
            Play as <strong>Rex</strong> alongside <strong>LOSH</strong> — Earth City, Research Park &amp; the Journey to the Moon.
          </p>

          <div className="max-w-xs mx-auto space-y-2 pt-2">
            <div className="h-2 rounded-full bg-white/10 overflow-hidden border border-white/15">
              <div
                className="h-full bg-gradient-to-r from-pink-500 via-amber-400 to-sky-400 transition-all duration-150"
                style={{ width: `${Math.min(100, loadingPct)}%` }}
              />
            </div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">
              {loadingPct < 100 ? `Loading Earth City & Gravity Engine... ${Math.min(100, loadingPct)}%` : "World Ready • 60 FPS"}
            </div>
          </div>

          <button
            type="button"
            disabled={loadingPct < 100}
            onClick={() => setReady(true)}
            className="px-8 py-3.5 rounded-full bg-gradient-to-r from-pink-500 to-sky-500 disabled:opacity-40 text-white font-extrabold uppercase tracking-widest text-xs sm:text-sm shadow-[0_0_40px_rgba(236,72,153,0.45)] cursor-pointer hover:brightness-110 transition"
          >
            Start Earth Story →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-[#38bdf8] overflow-hidden select-none">
      <EarthWorldScene
        touchMove={touchMove}
        touchJump={touchJump}
        activeStep={step}
        onPosUpdate={(x, z) => setPos({ x, z })}
        onReachObjective={handleReach}
      />

      {/* Top Story HUD + Earth City Minimap */}
      <div className="fixed top-3 left-3 right-3 z-20 flex flex-wrap items-start justify-between gap-2 pointer-events-none">
        <div className="flex items-start gap-2.5">
          {/* Live Earth City Radar Minimap */}
          <div className="pointer-events-auto relative w-[104px] h-[104px] sm:w-[126px] sm:h-[126px] rounded-2xl overflow-hidden border-2 border-pink-400/60 bg-[#0c2918]/90 shadow-xl backdrop-blur-md shrink-0">
            <svg viewBox="-215 -225 430 345" className="w-full h-full block">
              <rect x="-215" y="-225" width="430" height="345" fill="#1b4328" opacity="0.7" />
              <rect x="-7" y="-225" width="14" height="345" fill="#334155" />
              <rect x="-140" y="-24" width="280" height="12" fill="#475569" />
              <rect x="63" y="-114" width="10" height="180" fill="#334155" />
              <rect x="-73" y="-114" width="10" height="180" fill="#334155" />
              <circle cx="0" cy="-18" r="7" fill="#f43f5e" />
              <circle cx="32" cy="-24" r="5.5" fill="#f59e0b" />
              <circle cx="-38" cy="20" r="5.5" fill="#38bdf8" />
              <circle cx="0" cy="-108" r="7" fill="#22d3ee" />
              <circle cx="0" cy="-145" r="8" fill="#cbd5e1" />
              <circle cx={currentObj.pos[0]} cy={currentObj.pos[2]} r="12" fill="none" stroke="#facc15" strokeWidth="3.5" />
              <circle cx={currentObj.pos[0]} cy={currentObj.pos[2]} r="5" fill="#facc15" />
              <circle cx={pos.x} cy={pos.z} r="7.5" fill="#38bdf8" stroke="#ffffff" strokeWidth="2.5" />
            </svg>
            <div className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] font-bold uppercase tracking-wider text-center text-sky-200 py-0.5 truncate px-1">
              {district} • 1G
            </div>
          </div>

          <div className="pointer-events-auto rounded-2xl bg-[#070b14]/88 border border-pink-400/45 px-3.5 py-2 backdrop-blur-md text-white max-w-[230px] sm:max-w-[260px]">
            <div className="text-[9px] font-extrabold uppercase tracking-widest text-pink-300">
              REX • Earth Story ({step}/{EARTH_STORY_OBJECTIVES.length}) • 1G
            </div>
            <div className="text-xs font-bold mt-0.5">{currentObj.title}</div>
            <div className="text-[10px] text-sky-300 font-mono">{dist}m ahead • Drag 360° • Scroll Zoom • WASD</div>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          {certEarned && (
            <Link
              href="/campaign"
              className="px-3.5 py-2 rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 text-black text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-xl"
            >
              <Award className="w-3.5 h-3.5" /> Crew Boarding &amp; Launch <ArrowRight className="w-3 h-3" />
            </Link>
          )}
          <Link
            href="/play?mode=solo"
            className="px-3 py-2 rounded-full bg-[#070b14]/85 border border-white/25 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
          >
            <Rocket className="w-3 h-3" /> Moon World
          </Link>
        </div>
      </div>

      {/* Centered Cinematic Video-Game Story Pop-Up Card */}
      {dialogue && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border-2 border-pink-400/75 bg-[#070b14]/95 p-6 text-white shadow-[0_24px_80px_rgba(236,72,153,0.38)] space-y-3 text-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-400/50 text-[10px] font-extrabold uppercase tracking-widest text-pink-200">
              {dialogue.speaker} {dialogue.stepNum > 0 ? `• Chapter ${dialogue.stepNum}/8` : "• Intro"}
            </div>
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight">
              {dialogue.title}
            </h2>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
              &ldquo;{dialogue.text}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setDialogue(null)}
              className="mt-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-pink-500 to-sky-500 text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer hover:brightness-110 transition"
            >
              Continue Adventure →
            </button>
          </div>
        </div>
      )}

      {/* Compact Touch D-Pad + Jump for Mobile */}
      <div className="fixed bottom-3 left-3 z-20 flex sm:hidden items-center gap-1.5">
        <button type="button" onPointerDown={() => setTouchMove({ x: -1, z: 0 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">◀</button>
        <div className="flex flex-col gap-1.5">
          <button type="button" onPointerDown={() => setTouchMove({ x: 0, z: -1 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▲</button>
          <button type="button" onPointerDown={() => setTouchMove({ x: 0, z: 1 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▼</button>
        </div>
        <button type="button" onPointerDown={() => setTouchMove({ x: 1, z: 0 })} onPointerUp={() => setTouchMove({ x: 0, z: 0 })} className="w-10 h-10 rounded-full bg-black/60 text-white font-bold">▶</button>
      </div>
      <button
        type="button"
        onPointerDown={() => setTouchJump(true)}
        onPointerUp={() => setTouchJump(false)}
        className="fixed bottom-5 right-4 z-20 sm:hidden px-4 py-3 rounded-full bg-pink-500 text-white text-xs font-extrabold uppercase shadow-xl"
      >
        Jump
      </button>
    </div>
  );
}
