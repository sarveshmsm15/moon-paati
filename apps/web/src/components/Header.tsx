"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { OrnateDivider } from "./ui/OrnateDivider";
import { Volume2, VolumeX, Menu, X } from "lucide-react";
import { audioEngine } from "@/lib/audio";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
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
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-[#070B14]/90 backdrop-blur-md py-3" : "bg-gradient-to-b from-[#070B14]/90 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-full border border-[#DE8435]/70 bg-[#111726] flex items-center justify-center shadow-[0_0_15px_rgba(222,132,53,0.3)] group-hover:border-[#DE8435] transition-colors">
            <span className="font-display text-sm font-bold text-[#DE8435]">MP</span>
          </div>
          <div>
            <span className="font-display text-lg tracking-[0.18em] text-[#F4EFE6] font-bold">
              MOON PAATI
            </span>
            <span className="block font-condensed text-[10px] tracking-[0.25em] text-[#BDD6E6]/70 uppercase">
              Lunar Kitchen &amp; Co-op
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8 font-condensed uppercase tracking-[0.16em] text-sm text-[#F4EFE6]/85">
          <Link href="/#discover" className="hover:text-[#DE8435] transition-colors">
            Discover
          </Link>
          <div className="relative group py-2">
            <span className="cursor-pointer hover:text-[#DE8435] transition-colors">Play Modes</span>
            <div className="invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 absolute left-1/2 -translate-x-1/2 top-full pt-2 w-56">
              <div className="bg-[#111726]/95 border border-[#BDD6E6]/25 p-3 shadow-2xl">
                <Link href="/play?mode=solo" className="block py-2 px-3 hover:text-[#DE8435] text-xs">
                  Solo Adventure
                </Link>
                <OrnateDivider />
                <Link href="/play?mode=duo" className="block py-2 px-3 hover:text-[#DE8435] text-xs">
                  Duo Co-op (Room Code)
                </Link>
                <OrnateDivider />
                <Link href="/arcade" className="block py-2 px-3 hover:text-[#DE8435] text-xs">
                  Mini-Game Arcade
                </Link>
              </div>
            </div>
          </div>
          <Link href="/leaderboard" className="hover:text-[#DE8435] transition-colors">
            Leaderboard
          </Link>
          <Link href="/help" className="hover:text-[#DE8435] transition-colors">
            Controls
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-4">
          <button
            type="button"
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            onClick={() => {
              audioEngine.muted = !muted;
              setMuted(!muted);
            }}
            className="p-2 text-[#BDD6E6]/80 hover:text-[#DE8435] transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {user ? (
            <div className="flex items-center gap-3">
              <Link
                href="/profile"
                className="font-condensed uppercase tracking-[0.14em] text-xs px-3 py-1.5 border border-[#BDD6E6]/30 hover:border-[#DE8435] text-[#F4EFE6] transition-colors"
              >
                {user.displayName} • Lv.{user.level}
              </Link>
              <Link
                href="/play"
                className="font-condensed uppercase tracking-[0.18em] text-xs font-bold px-5 py-2 bg-[#E40712] hover:bg-[#c50610] text-white transition-colors"
              >
                Play Now
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="font-condensed uppercase tracking-[0.16em] text-xs text-[#BDD6E6] hover:text-white px-3 py-2"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="font-condensed uppercase tracking-[0.18em] text-xs font-bold px-5 py-2 border border-[#DE8435] text-[#DE8435] hover:bg-[#DE8435] hover:text-[#070B14] transition-colors"
              >
                Join Settlement
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          className="md:hidden text-[#F4EFE6] p-2"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Hairline frost-blue gradient stroke matching D&D header */}
      <div aria-hidden="true" className="w-full h-[1px] mt-3">
        <svg className="w-full h-full" preserveAspectRatio="none" viewBox="0 0 1264 1">
          <path d="M1263.75 0.5H0.25" stroke="url(#hdr_stroke)" strokeOpacity="0.65" />
          <defs>
            <linearGradient id="hdr_stroke" x1="0" y1="0.5" x2="1264" y2="0.5" gradientUnits="userSpaceOnUse">
              <stop stopColor="#BDD6E6" stopOpacity="0" />
              <stop offset="0.5" stopColor="#BDD6E6" />
              <stop offset="1" stopColor="#BDD6E6" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#070B14]/98 border-b border-[#BDD6E6]/20 px-6 py-6 space-y-4 font-condensed uppercase tracking-[0.16em]">
          <Link href="/play" onClick={() => setMobileOpen(false)} className="block text-[#DE8435] font-bold">
            Play Now
          </Link>
          <Link href="/arcade" onClick={() => setMobileOpen(false)} className="block text-[#F4EFE6]">
            Mini-Game Arcade
          </Link>
          <Link href="/leaderboard" onClick={() => setMobileOpen(false)} className="block text-[#F4EFE6]">
            Leaderboard
          </Link>
          <Link href="/help" onClick={() => setMobileOpen(false)} className="block text-[#F4EFE6]">
            Controls &amp; Help
          </Link>
          <OrnateDivider />
          {user ? (
            <Link href="/profile" onClick={() => setMobileOpen(false)} className="block text-[#BDD6E6]">
              Profile ({user.displayName})
            </Link>
          ) : (
            <div className="flex gap-4">
              <Link href="/login" onClick={() => setMobileOpen(false)} className="text-[#BDD6E6]">
                Login
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="text-[#DE8435]">
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
