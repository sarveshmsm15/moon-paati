"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Volume2, VolumeX, Plus, Minus, ArrowRight, Rocket } from "lucide-react";
import { audioEngine, playSfx } from "@/lib/audio";
import { getAssetPath } from "@/lib/assetPath";
import { RechabiteFlipButton } from "./ui/RechabiteFlipButton";

const DRAWER_SECTIONS = [
  {
    id: "play",
    label: "Play Solo",
    href: "/play?mode=solo",
    hoverBg: "#7ec3f7",
    dir: 1 as const,
  },
  {
    id: "worlds",
    label: "Our Worlds",
    hoverBg: "#ff8f5f",
    dir: -1 as const,
    children: [
      { label: "Paati's Kitchen", href: "/#worlds" },
      { label: "Lunar Greenhouse", href: "/#worlds" },
      { label: "O2 Mega City", href: "/#worlds" },
      { label: "VIP Moon City", href: "/#worlds" },
    ],
  },
  {
    id: "kitchen",
    label: "Eat & Cook",
    hoverBg: "#fda1c5",
    dir: 1 as const,
    children: [
      { label: "12-Dish Indian Menu", href: "/#menu" },
      { label: "Moon Archive", href: "/#gallery" },
      { label: "Mini-Game Arcade", href: "/arcade" },
    ],
  },
  {
    id: "crew",
    label: "Crew & Lore",
    hoverBg: "#e997f4",
    dir: -1 as const,
    children: [
      { label: "Meet the Crew", href: "/#crew" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "Controls & Help", href: "/help" },
    ],
  },
  {
    id: "arcade",
    label: "Arcade",
    href: "/arcade",
    hoverBg: "#ffe71c",
    dir: 1 as const,
  },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<"hero" | "worlds" | "controls">("hero");
  const [muted, setMuted] = useState(false);

  const { data } = useQuery({
    queryKey: ["auth-me"],
    queryFn: async () => {
      const res = await fetch("/api/auth/me");
      if (!res.ok) return { user: null };
      return res.json();
    },
    retry: false,
  });

  useEffect(() => {
    setMenuOpen(false);
    setSheetOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setSheetOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (pathname?.startsWith("/play")) {
    return null;
  }

  const user = data?.user;

  return (
    <>
      {/* Exact Rechabite centered floating black header pill + attached 3-col strip */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 pt-3 sm:pt-4 px-3">
        <div className="mx-auto flex flex-col items-center w-full max-w-[33em]">
          <div className="pointer-events-auto relative flex w-full flex-col rounded-[4px] bg-black px-4 py-3 text-white shadow-[0_14px_40px_rgba(0,0,0,0.45)] border border-white/10">
            <div className="flex items-center justify-between gap-4 sm:gap-10">
              {/* Two-bar minimal hamburger */}
              <button
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => {
                  playSfx("click");
                  setMenuOpen((v) => !v);
                }}
                className="flex cursor-pointer flex-col gap-[7px] p-1 transition-transform duration-300 ease-fancy hover:scale-95"
              >
                <span
                  className={`block h-[2px] w-7 bg-white transition-transform duration-300 ease-fancy ${
                    menuOpen ? "translate-y-[4.5px] rotate-45" : ""
                  }`}
                />
                <span
                  className={`block h-[2px] w-7 bg-white transition-transform duration-300 ease-fancy ${
                    menuOpen ? "-translate-y-[4.5px] -rotate-45" : ""
                  }`}
                />
              </button>

              {/* Center Marquee Wordmark */}
              <Link
                href="/"
                rel="home"
                onClick={() => {
                  playSfx("click");
                  setMenuOpen(false);
                }}
                className="font-heading text-xl sm:text-2xl font-extrabold uppercase tracking-[0.14em] leading-none text-white hover:text-[#ffe71c] transition-colors"
              >
                MOON PAATI
              </Link>

              {/* Right: Geometric Lunar Triangle Crest + Audio Toggle */}
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  aria-label={muted ? "Unmute audio" : "Mute audio"}
                  onClick={() => {
                    audioEngine.muted = !muted;
                    setMuted(!muted);
                  }}
                  className="text-white/75 hover:text-[#ffe71c] transition-colors p-1"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <Link
                  href="/"
                  aria-label="Moon Paati Home"
                  className="text-white hover:text-[#ff5598] transition-colors"
                >
                  <svg className="h-5 w-6" viewBox="0 0 26 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                      d="M0 24.796H25.8167L12.9083 0L0 24.796ZM12.9083 7.14967L14.3326 16.882C13.8721 16.7918 13.3926 16.7395 12.9083 16.7395C12.4241 16.7395 11.9446 16.7918 11.4841 16.882L12.9083 7.14967ZM6.69866 23.5854C7.0025 20.4283 9.67057 17.9501 12.9083 17.9501C16.1461 17.9501 18.8142 20.4283 19.118 23.5854H6.69866Z"
                      fill="currentColor"
                    />
                  </svg>
                </Link>
              </div>
            </div>

            {/* Expandable Accordion Drawer with 3D rotateX Color-Coded Rows */}
            <div
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-fancy ${
                menuOpen ? "grid-rows-[1fr] opacity-100 mt-3" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <nav aria-label="Primary navigation" className="w-full pt-2 pb-1">
                  <ul className="flex w-full flex-col">
                    {DRAWER_SECTIONS.map((sec) => {
                      const isExpanded = openAccordion === sec.id;
                      const faceStyle: React.CSSProperties = {
                        ["--face" as string]: "2.75rem",
                        ["--dir" as string]: sec.dir,
                      };
                      return (
                        <li key={sec.id} className="border-t border-white/15 first:border-t-0">
                          {sec.href ? (
                            <Link
                              href={sec.href}
                              onClick={() => {
                                playSfx("click");
                                setMenuOpen(false);
                              }}
                              className="rc-flip group flex w-full items-center"
                              style={faceStyle}
                            >
                              <span className="rc-flip-inner">
                                <span className="rc-flip-front justify-between rounded-[3px] px-2 text-white">
                                  <span className="font-heading text-2xl font-bold uppercase tracking-wide">
                                    {sec.label}
                                  </span>
                                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[3px] border border-current">
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </span>
                                </span>
                                <span
                                  className="rc-flip-reveal justify-between rounded-[3px] px-2 text-black"
                                  style={{ backgroundColor: sec.hoverBg }}
                                >
                                  <span className="font-heading text-2xl font-bold uppercase tracking-wide">
                                    {sec.label}
                                  </span>
                                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[3px] border border-current">
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </span>
                                </span>
                              </span>
                            </Link>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  playSfx("click");
                                  setOpenAccordion(isExpanded ? null : sec.id);
                                }}
                                className="rc-flip group flex w-full items-center text-left"
                                style={faceStyle}
                              >
                                <span className="rc-flip-inner">
                                  <span className="rc-flip-front justify-between rounded-[3px] px-2 text-white">
                                    <span className="font-heading text-2xl font-bold uppercase tracking-wide">
                                      {sec.label}
                                    </span>
                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-[3px] border border-current">
                                      {isExpanded ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                    </span>
                                  </span>
                                  <span
                                    className="rc-flip-reveal justify-between rounded-[3px] px-2 text-black"
                                    style={{ backgroundColor: sec.hoverBg }}
                                  >
                                    <span className="font-heading text-2xl font-bold uppercase tracking-wide">
                                      {sec.label}
                                    </span>
                                    <span className="flex size-7 shrink-0 items-center justify-center rounded-[3px] border border-current">
                                      {isExpanded ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                                    </span>
                                  </span>
                                </span>
                              </button>
                              <div
                                className={`grid transition-[grid-template-rows] duration-300 ease-fancy ${
                                  isExpanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                                }`}
                              >
                                <ul className="overflow-hidden flex flex-col">
                                  {sec.children?.map((child) => (
                                    <li key={child.label}>
                                      <Link
                                        href={child.href}
                                        onClick={() => {
                                          playSfx("click");
                                          setMenuOpen(false);
                                        }}
                                        className="rc-technical inline-block w-full py-2.5 pl-3 text-white/65 hover:text-white transition-colors"
                                      >
                                        // {child.label}
                                      </Link>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </>
                          )}
                        </li>
                      );
                    })}

                    <li className="border-t border-white/15 pt-2 mt-1 flex items-center justify-between px-2">
                      <Link
                        href={user ? "/profile" : "/login"}
                        onClick={() => setMenuOpen(false)}
                        className="rc-technical text-[#ffe71c] hover:underline"
                      >
                        {user ? `${user.displayName} • Lv.${user.level}` : "Login / Register →"}
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          setSheetOpen(true);
                        }}
                        className="rc-technical text-white/75 hover:text-white"
                      >
                        Quick Launch
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>

          {/* Attached 3-column Sub-Nav Strip with 3D Flip Hover Colors */}
          <nav aria-label="Quick actions" className="w-full pt-[2px] hidden sm:block">
            <ul className="pointer-events-auto grid w-full grid-cols-3 items-center rounded-[4px] bg-black p-[2px] gap-[2px] shadow-[0_8px_28px_rgba(0,0,0,0.35)]">
              <li className="relative hover:z-10">
                <Link
                  href="/play?mode=solo"
                  onClick={() => playSfx("click")}
                  className="rc-flip rc-flip-tilt block w-full"
                  style={{ ["--face" as string]: "2.7rem", ["--dir" as string]: 1 }}
                >
                  <span className="rc-flip-inner">
                    <span className="rc-flip-front rounded-[3px] border border-black bg-white text-black rc-technical text-[11px] font-bold">
                      Play Now
                    </span>
                    <span className="rc-flip-reveal rounded-[3px] border border-black bg-[#ffe71c] text-black rc-technical text-[11px] font-bold">
                      Play Now
                    </span>
                  </span>
                </Link>
              </li>
              <li className="relative hover:z-10">
                <Link
                  href="/#menu"
                  onClick={() => playSfx("click")}
                  className="rc-flip rc-flip-tilt block w-full"
                  style={{ ["--face" as string]: "2.7rem", ["--dir" as string]: -1 }}
                >
                  <span className="rc-flip-inner">
                    <span className="rc-flip-front rounded-[3px] border border-black bg-white text-black rc-technical text-[11px] font-bold">
                      Eat &amp; Cook
                    </span>
                    <span className="rc-flip-reveal rounded-[3px] border border-black bg-[#ff5598] text-black rc-technical text-[11px] font-bold">
                      Eat &amp; Cook
                    </span>
                  </span>
                </Link>
              </li>
              <li className="relative hover:z-10">
                <button
                  type="button"
                  onClick={() => {
                    playSfx("click");
                    setSheetOpen(true);
                  }}
                  className="rc-flip rc-flip-tilt block w-full cursor-pointer"
                  style={{ ["--face" as string]: "2.7rem", ["--dir" as string]: 1 }}
                >
                  <span className="rc-flip-inner">
                    <span className="rc-flip-front rounded-[3px] border border-black bg-white text-black rc-technical text-[11px] font-bold">
                      Launch
                    </span>
                    <span className="rc-flip-reveal rounded-[3px] border border-black bg-[#fe2902] text-black rc-technical text-[11px] font-bold">
                      Launch
                    </span>
                  </span>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      {/* Slide-Over Right-Hand Quick Launch Sheet (matching Rechabite's Book Drawer) */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[70]">
          <button
            type="button"
            aria-label="Close quick launch drawer"
            onClick={() => setSheetOpen(false)}
            className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Quick Launch Mission Sheet"
            className="absolute top-0 right-0 flex h-full w-full max-w-[469px] p-2 sm:p-3"
          >
            <div className="flex w-full flex-col gap-5 overflow-y-auto overscroll-contain rounded-lg border border-white/20 bg-[#0f0f0f] p-5 text-white shadow-2xl">
              <div className="flex items-center justify-between gap-4">
                <p className="font-heading text-3xl font-bold uppercase tracking-wide">
                  Launch Sector 7
                </p>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSheetOpen(false)}
                  className="flex h-7 w-12 shrink-0 items-center justify-center rounded-[3px] border border-white hover:bg-white hover:text-black transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {[
                  { id: "hero" as const, label: "Solo Adventure" },
                  { id: "worlds" as const, label: "Our 6 Lunar Worlds" },
                  { id: "controls" as const, label: "Controls & Access" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    aria-selected={sheetTab === tab.id}
                    onClick={() => {
                      playSfx("click");
                      setSheetTab(tab.id);
                    }}
                    className={`rounded-[4px] border border-white py-2 text-center font-heading text-2xl font-bold uppercase transition-colors ${
                      sheetTab === tab.id ? "bg-white text-black" : "bg-transparent text-white hover:bg-white/10"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {sheetTab === "hero" && (
                <div className="flex flex-col gap-4 pt-2">
                  <p className="rc-technical text-white/65">// Select Hero &amp; Enter 3D World</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[6px] border border-white/20 bg-white/5 p-3 text-center">
                      <img
                        src={getAssetPath("/images/crew/arjun.png")}
                        alt="Astronaut Arjun"
                        className="w-full h-32 object-contain mx-auto mb-2"
                      />
                      <p className="font-heading text-xl font-bold uppercase text-[#ffe71c]">Arjun</p>
                      <p className="rc-technical text-[10px] text-white/70">EVA Striker</p>
                    </div>
                    <div className="rounded-[6px] border border-white/20 bg-white/5 p-3 text-center">
                      <img
                        src={getAssetPath("/images/crew/ananya.png")}
                        alt="Astronaut Ananya"
                        className="w-full h-32 object-contain mx-auto mb-2"
                      />
                      <p className="font-heading text-xl font-bold uppercase text-[#ff5598]">Ananya</p>
                      <p className="rc-technical text-[10px] text-white/70">Recon Scout</p>
                    </div>
                  </div>
                  <RechabiteFlipButton
                    label="Launch 3D Solo Adventure"
                    href="/play?mode=solo"
                    frontBg="#ffe71c"
                    hoverBg="#ff5598"
                    size="lg"
                    className="w-full mt-2"
                    icon={<Rocket className="w-4 h-4" />}
                  />
                  <div className="rounded-[4px] border border-white/15 bg-black p-3 rc-technical text-[11px] text-white/70">
                    // Duo Co-op Multiplayer: Coming Soon
                  </div>
                </div>
              )}

              {sheetTab === "worlds" && (
                <div className="flex flex-col gap-2.5 pt-2">
                  <p className="rc-technical text-white/65">// Active South Pole Zones</p>
                  {[
                    { code: "L1", name: "Paati's Kitchen", color: "#ffe71c", desc: "Cook 12 authentic Indian dishes." },
                    { code: "L2", name: "Lunar Greenhouse", color: "#00ddb9", desc: "Harvest rice, curry, tomatoes & chilies." },
                    { code: "L3", name: "Sci-Fi Research Lab", color: "#7ec3f7", desc: "Repair oxygen locks & grab supply kits." },
                    { code: "L4", name: "O2 Mega City", color: "#ff8f5f", desc: "16-tower domed metropolis & streets." },
                    { code: "L5", name: "VIP Moon City", color: "#fda1c5", desc: "Manor, Clubhouse, Mally Market & Jet." },
                    { code: "L6", name: "Moon Forest & Alien Zone", color: "#e997f4", desc: "Glowing crystals & alien patrol encounters." },
                  ].map((w) => (
                    <div
                      key={w.code}
                      className="flex items-center gap-3 rounded-[4px] border border-white/15 bg-black p-3"
                    >
                      <span
                        className="px-2.5 py-1 rounded-[3px] text-black font-heading font-extrabold text-lg shrink-0"
                        style={{ backgroundColor: w.color }}
                      >
                        {w.code}
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading text-xl font-bold uppercase leading-none">{w.name}</p>
                        <p className="text-xs text-white/65 mt-1">{w.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {sheetTab === "controls" && (
                <div className="flex flex-col gap-3 pt-2 text-sm text-white/85">
                  <p className="rc-technical text-white/65">// Quick Reference</p>
                  <ul className="space-y-2 border border-white/15 rounded-[4px] bg-black p-4">
                    <li><strong className="text-[#ffe71c]">W A S D:</strong> Float &amp; steer across the Moon</li>
                    <li><strong className="text-[#ffe71c]">Shift / Space:</strong> Sprint / Low-G Jump</li>
                    <li><strong className="text-[#ffe71c]">E:</strong> Collect, Talk to Paati, Enter Vehicles</li>
                    <li><strong className="text-[#ffe71c]">F / Click:</strong> Fire Hand-Locked Stun Blaster</li>
                    <li><strong className="text-[#ffe71c]">M / Q:</strong> Toggle Minimap / Ingredient Box</li>
                  </ul>
                  <RechabiteFlipButton
                    label="Full Controls & Help"
                    href="/help"
                    frontBg="#ffffff"
                    hoverBg="#7ec3f7"
                    className="w-full"
                  />
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
