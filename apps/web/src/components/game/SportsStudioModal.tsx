"use client";

import React, { useEffect, useRef, useState } from "react";
import { X, Trophy, Music, Palette, Waves, Trash2, CheckCircle2 } from "lucide-react";
import { playSfx } from "@/lib/audio";

export type StudioTab = "sports" | "music" | "canvas";

interface SportsStudioModalProps {
  initialTab?: StudioTab;
  savedPainting: string | null;
  onReward: (label: string, xp: number, coins: number, tickets: number) => void;
  onEmote: (emote: string) => void;
  onSavePainting: (dataUrl: string | null) => void;
  onClose: () => void;
}

const PRESET_EMOTES = [
  "👋 Hello!",
  "💃 Space Dance!",
  "🎉 Awesome!",
  "😂 Haha!",
  "🥞 Dosa Chef!",
  "🚀 Blast Off!",
];

const BRUSH_COLORS = ["#FACC15", "#38BDF8", "#F472B6", "#4ADE80", "#F97316", "#C084FC", "#FFFFFF"];

export function SportsStudioModal({
  initialTab = "sports",
  savedPainting,
  onReward,
  onEmote,
  onSavePainting,
  onClose,
}: SportsStudioModalProps) {
  const [tab, setTab] = useState<StudioTab>(initialTab);

  // Sports mini-games state
  const [hoopPos, setHoopPos] = useState(50);
  const hoopDir = useRef(1);
  const [bballScore, setBballScore] = useState(0);
  const [bballMsg, setBballMsg] = useState("");
  const [goalMsg, setGoalMsg] = useState("");
  const [slideCombo, setSlideCombo] = useState(0);

  // DJ Beat Pad state
  const [activePad, setActivePad] = useState<number | null>(null);
  const [djTaps, setDjTaps] = useState(0);

  // Creative Canvas state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState("#FACC15");
  const [brushSize, setBrushSize] = useState(6);
  const [savedNotice, setSavedNotice] = useState(false);

  // Basketball moving meter
  useEffect(() => {
    if (tab !== "sports") return;
    const id = window.setInterval(() => {
      setHoopPos((p) => {
        let next = p + hoopDir.current * 4.5;
        if (next >= 96) { next = 96; hoopDir.current = -1; }
        else if (next <= 4) { next = 4; hoopDir.current = 1; }
        return next;
      });
    }, 32);
    return () => window.clearInterval(id);
  }, [tab]);

  // Restore saved painting onto canvas
  useEffect(() => {
    if (tab !== "canvas" || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#090F1E";
    ctx.fillRect(0, 0, 320, 200);
    if (savedPainting) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, 320, 200);
      img.src = savedPainting;
    }
  }, [tab, savedPainting]);

  const shootBasketball = () => {
    const swish = hoopPos >= 42 && hoopPos <= 58;
    const made = hoopPos >= 28 && hoopPos <= 72;
    if (swish) {
      setBballScore((s) => s + 3);
      setBballMsg("🔥 ZERO-G SWISH! +3 PTS");
      playSfx("success");
      onReward("Basketball Swish", 35, 22, 10);
    } else if (made) {
      setBballScore((s) => s + 2);
      setBballMsg("🏀 Nice shot! +2 PTS");
      playSfx("collect");
      onReward("Basketball Score", 20, 12, 6);
    } else {
      setBballMsg("Missed rim — aim for center!");
      playSfx("error");
    }
  };

  const kickPenalty = (lane: "LEFT" | "CENTER" | "RIGHT") => {
    const goalie = ["LEFT", "CENTER", "RIGHT"][Math.floor(Math.random() * 3)];
    if (lane !== goalie) {
      setGoalMsg(`⚽ GOOOAL! Shot ${lane}, goalie dove ${goalie}!`);
      playSfx("success");
      onReward("Football Goal", 30, 18, 8);
    } else {
      setGoalMsg(`🧤 Saved by Alien Goalie (${goalie})! Try again!`);
      playSfx("error");
    }
  };

  const hitSlideSplash = () => {
    const next = slideCombo + 1;
    setSlideCombo(next);
    playSfx("jump");
    if (next % 5 === 0) {
      onReward("Water Slide Splash Combo", 45, 28, 12);
    }
  };

  const playDjPad = (idx: number) => {
    setActivePad(idx);
    const next = djTaps + 1;
    setDjTaps(next);
    const sfxMap: Array<"collect" | "jump" | "hover" | "click"> = ["collect", "jump", "hover", "click"];
    playSfx(sfxMap[idx % 4]);
    setTimeout(() => setActivePad(null), 160);
    if (next % 8 === 0) {
      onReward("DJ Lunar Beat Drop", 40, 24, 10);
    }
  };

  const drawAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.arc(x, y, brushSize, 0, Math.PI * 2);
    ctx.fill();
  };

  const handleSaveArt = () => {
    if (!canvasRef.current) return;
    const url = canvasRef.current.toDataURL("image/png");
    onSavePainting(url);
    setSavedNotice(true);
    playSfx("success");
    onReward("Gallery Artwork Created", 55, 30, 14);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onWheel={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <div className="bg-[#0B1021] border-2 border-[#22D3EE] max-w-3xl w-full max-h-[90vh] overflow-y-auto touch-pan-y p-5 space-y-4 rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.88)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-2xl font-bold text-[#67E8F9]">
              Sports, Water Park, Music &amp; Creative Studio
            </h2>
            <p className="text-[11px] text-[#CBD5E1]">Play games, drop beats, send safe emotes &amp; paint art for your Moon Home!</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Studio"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "sports" as const, label: "Sports & Water", icon: Waves },
            { id: "music" as const, label: "DJ & Emotes", icon: Music },
            { id: "canvas" as const, label: "Art Gallery", icon: Palette },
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
                  ? "bg-[#22D3EE] text-[#051021] border-white"
                  : "bg-[#141B33] text-white/80 border-white/15"
              }`}
            >
              <t.icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: SPORTS & WATER PARK */}
        {tab === "sports" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Basketball */}
            <div className="p-4 rounded-2xl bg-[#141B33] border border-[#F97316]/60 space-y-3 text-center">
              <p className="font-display font-bold text-sm text-[#FED7AA]">🏀 Zero-G Hoops ({bballScore})</p>
              <div className="relative h-7 rounded-full bg-[#020617] border border-white/25 overflow-hidden">
                <div className="absolute top-0 bottom-0 bg-[#22C55E]/70" style={{ left: "42%", width: "16%" }} />
                <div className="absolute top-0 bottom-0 w-2 bg-white -translate-x-1/2" style={{ left: `${hoopPos}%` }} />
              </div>
              <button
                type="button"
                onClick={shootBasketball}
                className="w-full py-2 rounded-xl bg-[#F97316] text-[#18100A] font-display font-bold text-xs uppercase"
              >
                Shoot Ball!
              </button>
              {bballMsg && <p className="text-[11px] text-[#FDE68A]">{bballMsg}</p>}
            </div>

            {/* Football Penalty */}
            <div className="p-4 rounded-2xl bg-[#141B33] border border-[#4ADE80]/60 space-y-3 text-center">
              <p className="font-display font-bold text-sm text-[#86EFAC]">⚽ Lunar Penalty Kick</p>
              <div className="grid grid-cols-3 gap-1.5">
                {(["LEFT", "CENTER", "RIGHT"] as const).map((lane) => (
                  <button
                    key={lane}
                    type="button"
                    onClick={() => kickPenalty(lane)}
                    className="py-2 rounded-lg bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] text-[10px] font-display font-bold"
                  >
                    {lane}
                  </button>
                ))}
              </div>
              {goalMsg && <p className="text-[11px] text-[#BBF7D0]">{goalMsg}</p>}
            </div>

            {/* Water Slide Splash */}
            <div className="p-4 rounded-2xl bg-[#141B33] border border-[#22D3EE]/60 space-y-3 text-center">
              <p className="font-display font-bold text-sm text-[#A5F3FC]">🛝 Water Slide Splash</p>
              <p className="text-xs text-white/80 font-mono">Combo ×{slideCombo}</p>
              <button
                type="button"
                onClick={hitSlideSplash}
                className="w-full py-2 rounded-xl bg-[#22D3EE] text-[#051021] font-display font-bold text-xs uppercase active:scale-90 transition-transform"
              >
                SPLASH! (+Bonus /5)
              </button>
              <p className="text-[10px] text-[#7DD3FC]">Visit Water Park (-275, -90)!</p>
            </div>
          </div>
        )}

        {/* TAB 2: DJ RHYTHM ARENA & SAFE EMOTES */}
        {tab === "music" && (
          <div className="space-y-4">
            <div>
              <p className="font-display text-xs font-bold uppercase text-[#C084FC] mb-2">
                🎛️ DJ Synth Pads ({djTaps} beats • Bonus every 8 beats!)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { name: "COSMIC BASS", color: "#38BDF8" },
                  { name: "MOON KICK", color: "#F472B6" },
                  { name: "DOSA SNAP", color: "#FACC15" },
                  { name: "NEBULA DROP", color: "#4ADE80" },
                ].map((pad, i) => (
                  <button
                    key={pad.name}
                    type="button"
                    onClick={() => playDjPad(i)}
                    className={`py-5 rounded-2xl border-2 font-display font-bold text-xs transition-all active:scale-90 ${
                      activePad === i ? "bg-white text-[#0B1021] scale-95" : "bg-[#141B33] text-white"
                    }`}
                    style={{ borderColor: pad.color }}
                  >
                    {pad.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display text-xs font-bold uppercase text-[#FCD34D] mb-2">
                😊 Safe Preset Emotes (Shows Above Your Astronaut!)
              </p>
              <div className="flex flex-wrap gap-2">
                {PRESET_EMOTES.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => {
                      playSfx("collect");
                      onEmote(em);
                    }}
                    className="px-3.5 py-2 rounded-full bg-[#1E1B4B] hover:bg-[#312E81] border border-[#C084FC] text-xs font-display font-bold text-white"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: CREATIVE CANVAS DRAWING STUDIO */}
        {tab === "canvas" && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {BRUSH_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Brush ${c}`}
                    onClick={() => setBrushColor(c)}
                    className={`w-6 h-6 rounded-full border-2 ${brushColor === c ? "border-white scale-110" : "border-black/40"}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-white">
                <span>Brush:</span>
                <input
                  type="range"
                  min={2}
                  max={16}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                />
              </div>
            </div>

            <canvas
              ref={canvasRef}
              width={320}
              height={200}
              className="w-full max-w-md mx-auto block rounded-xl border-2 border-[#38BDF8] touch-none cursor-crosshair bg-[#090F1E]"
              onPointerDown={(e) => {
                drawingRef.current = true;
                drawAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (drawingRef.current) drawAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                drawingRef.current = false;
              }}
              onPointerLeave={() => {
                drawingRef.current = false;
              }}
            />

            <div className="flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleSaveArt}
                className="px-5 py-2 rounded-xl bg-[#22C55E] hover:bg-[#4ADE80] text-[#052E16] font-display font-bold text-xs uppercase flex items-center gap-1.5"
              >
                <Trophy className="w-3.5 h-3.5" /> Save to Moon Home Gallery
              </button>
              <button
                type="button"
                onClick={() => {
                  const ctx = canvasRef.current?.getContext("2d");
                  if (ctx) {
                    ctx.fillStyle = "#090F1E";
                    ctx.fillRect(0, 0, 320, 200);
                  }
                  onSavePainting(null);
                }}
                className="px-4 py-2 rounded-xl bg-red-500/20 text-red-200 font-display font-bold text-xs uppercase flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            </div>
            {savedNotice && (
              <p className="text-center text-xs text-[#86EFAC] font-bold flex items-center justify-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Hung on your 3D Moon Home Gallery Wall!
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
