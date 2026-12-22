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
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled ? "py-3 bg-[#212121]/20 backdrop-blur-md" : "py-5"
        }`}
      >
        <div className="w-full max-w-[1600px] mx-auto px-5 sm:px-10 flex items-center justify-between gap-4">
          {/* Left: SuperPlay-style Bold Wordmark Badge */}
          <Link
            href="/"
            onMouseEnter={() => playSfx("hover")}
            onClick={() => playSfx("click")}
            className="inline-flex items-center gap-2.5 bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] rounded-2xl px-4 py-2 shadow-[0_4px_0_0_#212121] hover:translate-y-[2px] hover:shadow-[0_2px_0_0_#212121] transition-all"
          >
            <span className="w-3 h-3 rounded-full bg-[#E61A66] border border-[#212121]" />
            <span className="font-display text-base sm:text-xl font-bold tracking-tight">
              MOON PAATI
            </span>
          </Link>

          {/* Center Desktop Links */}
          <nav className="hidden lg:flex items-center gap-6 bg-[#FFFFF5]/95 text-[#212121] border-2 border-[#212121] rounded-full px-6 py-2 shadow-[0_4px_0_0_#212121] font-display text-sm font-bold">
            <Link href="/#about" className="hover:text-[#E61A66] transition-colors">
              About
            </Link>
            <Link href="/#crew" className="hover:text-[#E61A66] transition-colors">
              Crew
            </Link>
            <Link href="/#gallery" className="hover:text-[#E61A66] transition-colors">
              Moon Gallery
            </Link>
            <Link href="/arcade" className="hover:text-[#E61A66] transition-colors">
              Arcade
            </Link>
            <Link href="/leaderboard" className="hover:text-[#E61A66] transition-colors">
              Leaderboard
            </Link>
            <Link href="/help" className="hover:text-[#E61A66] transition-colors">
              Controls
            </Link>
          </nav>

          {/* Right: Play Button + Circular Menu Button */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              onClick={() => {
                audioEngine.muted = !muted;
                setMuted(!muted);
              }}
              className="w-10 h-10 rounded-full bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] shadow-[0_3px_0_0_#212121] flex items-center justify-center hover:bg-[#FFD400] transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {user ? (
              <Link
                href="/profile"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] shadow-[0_3px_0_0_#212121] font-display text-xs font-bold hover:bg-[#C2EFFF] transition-colors"
              >
                {user.displayName} • Lv.{user.level}
              </Link>
            ) : (
              <Link
                href="/login"
                className="hidden sm:inline-flex items-center px-4 py-2 rounded-full bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] shadow-[0_3px_0_0_#212121] font-display text-xs font-bold hover:bg-[#C2EFFF] transition-colors"
              >
                Login
              </Link>
            )}

            <Link
              href="/play?mode=solo"
              onClick={() => playSfx("click")}
              className="sp-btn-yellow sp-shine px-5 py-2 text-xs sm:text-sm uppercase"
            >
              Play Now
            </Link>

            <button
              type="button"
              aria-label="Menu"
              title="Menu"
              onClick={() => {
                playSfx("click");
                setMenuOpen(true);
              }}
              className="w-11 h-11 rounded-full bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] shadow-[0_4px_0_0_#212121] flex items-center justify-center hover:bg-[#FFD400] transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* SuperPlay Full-Screen Playful Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-[#E61A66] text-[#FFFFF5] flex flex-col justify-between p-6 sm:p-12 overflow-y-auto">
          <div className="flex items-center justify-between max-w-[1600px] w-full mx-auto">
            <span className="font-display text-2xl font-bold bg-[#FFFFF5] text-[#212121] border-2 border-[#212121] rounded-2xl px-4 py-2 shadow-[0_4px_0_0_#212121]">
              MOON PAATI
            </span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="w-12 h-12 rounded-full bg-[#FFD400] text-[#212121] border-2 border-[#212121] shadow-[0_4px_0_0_#212121] flex items-center justify-center"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <nav className="max-w-3xl mx-auto w-full flex flex-col items-center gap-4 my-8 font-display text-3xl sm:text-5xl font-bold text-center">
            {[
              { label: "Solo Adventure (3D)", href: "/play?mode=solo" },
              { label: "Mini-Game Arcade", href: "/arcade" },
              { label: "Lunar Crew", href: "/#crew" },
              { label: "Moon Gallery", href: "/#gallery" },
              { label: "Leaderboard", href: "/leaderboard" },
              { label: "Controls & Help", href: "/help" },
              { label: user ? `Profile (${user.displayName})` : "Login / Register", href: user ? "/profile" : "/login" },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => {
                  playSfx("click");
                  setMenuOpen(false);
                }}
                className="hover:text-[#FFD400] hover:scale-105 transition-all"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="max-w-[1600px] w-full mx-auto flex flex-wrap items-center justify-between gap-4 bg-[#F9F9ED] text-[#212121] rounded-3xl p-5 border-2 border-[#212121] shadow-[0_6px_0_0_#212121]">
            <span className="font-display font-bold text-sm">
              SOLO ADVENTURE LIVE • DUO CO-OP COMING SOON
            </span>
            <Link
              href="/play?mode=solo"
              onClick={() => setMenuOpen(false)}
              className="sp-btn-pink px-6 py-2.5 text-xs uppercase"
            >
              Launch 3D Game
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
