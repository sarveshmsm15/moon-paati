"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Volume2, VolumeX, Menu, X } from "lucide-react";
import { audioEngine, playSfx } from "@/lib/audio";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname?.startsWith("/play")) {
    return null;
  }

  const user = data?.user;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 h-[80px] flex items-center transition-all duration-300 ${
          scrolled
            ? "bg-[#100F2C]/85 backdrop-blur-md shadow-[0_10px_40px_rgba(0,0,15,0.65)]"
            : "bg-gradient-to-b from-[#000015]/80 to-transparent"
        }`}
      >
        <div className="w-full max-w-[1920px] mx-auto px-5 sm:px-10 lg:px-14 flex items-center justify-between gap-4">
          {/* Left: EV2-style Geometric MP Emblem + Burger Trigger */}
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-3 group"
              onMouseEnter={() => playSfx("hover")}
              onClick={() => playSfx("click")}
            >
              <svg
                viewBox="0 0 69 39"
                className="w-12 h-7 shrink-0 transition-transform duration-300 group-hover:scale-105"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M11 0H31L22 17H36L45 0H65L69 7L57 27H43L49 15H38L27 39L19 20H5L0 11L11 0Z"
                  className="fill-white group-hover:fill-[#D91F40] transition-colors duration-300"
                />
              </svg>
              <span className="font-orbitron text-sm sm:text-base font-extrabold tracking-[0.2em] text-white group-hover:text-[#D91F40] transition-colors">
                MOON PAATI
              </span>
            </Link>

            <button
              type="button"
              onClick={() => {
                playSfx("click");
                setMenuOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-2.5 font-orbitron text-xs font-bold uppercase tracking-[0.14em] text-white/90 hover:text-[#D91F40] transition-colors"
            >
              <span className="w-8 h-7 btn-clip-icon dark flex items-center justify-center">
                <Menu className="w-3.5 h-3.5 text-white" />
              </span>
              <span>MENU</span>
            </button>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-8 font-orbitron text-[13px] font-bold uppercase tracking-[0.14em] text-white/85">
            <Link href="/#about" className="hover:text-[#D91F40] transition-colors">
              About
            </Link>
            <Link href="/#roadmap" className="hover:text-[#D91F40] transition-colors">
              Roadmap
            </Link>
            <Link href="/#suits" className="hover:text-[#D91F40] transition-colors">
              Crew
            </Link>
            <Link href="/arcade" className="hover:text-[#D91F40] transition-colors">
              Arcade
            </Link>
            <Link href="/leaderboard" className="hover:text-[#D91F40] transition-colors">
              Leaderboard
            </Link>
            <Link href="/help" className="hover:text-[#D91F40] transition-colors">
              Controls
            </Link>
          </nav>

          {/* Right CTAs */}
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              onClick={() => {
                audioEngine.muted = !muted;
                setMuted(!muted);
              }}
              className="p-2 text-white/75 hover:text-[#D91F40] transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            <span className="hidden md:block h-5 w-px bg-white/30" aria-hidden="true" />

            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <Link
                  href="/profile"
                  className="font-orbitron uppercase tracking-[0.12em] text-xs px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  {user.displayName} • Lv.{user.level}
                </Link>
                <Link
                  href="/play?mode=solo"
                  onClick={() => playSfx("click")}
                  className="ev2-custom red !py-2.5 !px-5 !text-xs"
                >
                  Play Now
                </Link>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-4">
                <Link
                  href="/login"
                  className="font-orbitron uppercase tracking-[0.14em] text-xs font-bold text-white/90 hover:text-[#D91F40] transition-colors"
                >
                  Login
                </Link>
                <Link
                  href="/play?mode=solo"
                  onClick={() => playSfx("click")}
                  className="ev2-custom red !py-2.5 !px-5 !text-xs"
                >
                  Play Now
                </Link>
              </div>
            )}

            <button
              type="button"
              className="lg:hidden text-white p-2 hover:text-[#D91F40] transition-colors"
              aria-label="Toggle menu"
              onClick={() => setMenuOpen(true)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* EV2 Full-Screen Overlay Menu Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#000015]/95 backdrop-blur-xl flex flex-col justify-between p-6 sm:p-12">
          <div className="flex items-center justify-between max-w-[1920px] w-full mx-auto">
            <span className="font-orbitron text-lg font-extrabold tracking-[0.2em] text-white">
              MOON PAATI
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="btn-clip-icon red sm flex items-center justify-center"
            >
              <X className="w-5 h-5 text-white" />
            </button>
          </div>

          <nav className="max-w-4xl mx-auto w-full grid sm:grid-cols-2 gap-6 font-orbitron uppercase">
            {[
              { label: "Solo Adventure (3D)", href: "/play?mode=solo", accent: true },
              { label: "Mini-Game Arcade", href: "/arcade" },
              { label: "Lunar Crew & Suits", href: "/#suits" },
              { label: "Journey Roadmap", href: "/#roadmap" },
              { label: "Global Leaderboard", href: "/leaderboard" },
              { label: "Controls & Intel", href: "/help" },
              { label: user ? `Profile (${user.displayName})` : "Login", href: user ? "/profile" : "/login" },
              { label: "Join Settlement", href: "/register" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  playSfx("click");
                  setMenuOpen(false);
                }}
                className={`text-xl sm:text-2xl font-bold tracking-wide py-3 border-b border-white/10 transition-colors ${
                  item.accent
                    ? "text-[#D91F40] hover:text-white"
                    : "text-white/90 hover:text-[#D91F40]"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="max-w-[1920px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 text-xs font-roboto text-[#7F7A85]">
            <span>MOON PAATI • SOUTH POLE LUNAR BASE</span>
            <span>SOLO ADVENTURE LIVE • DUO CO-OP COMING SOON</span>
          </div>
        </div>
      )}
    </>
  );
}
