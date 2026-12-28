"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Menu, X } from "lucide-react";
import { audioEngine, playSfx } from "@/lib/audio";

const NAV_LINKS = [
  { label: "Worlds", href: "/#worlds" },
  { label: "Boosters", href: "/#boosters" },
  { label: "Crew", href: "/#crew" },
  { label: "Menu", href: "/#menu" },
  { label: "Arcade", href: "/arcade" },
  { label: "Leaderboard", href: "/leaderboard" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [audioOn, setAudioOn] = useState(true);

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
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (pathname?.startsWith("/play") || pathname?.startsWith("/campaign") || pathname?.startsWith("/orbit") || pathname?.startsWith("/earth")) {
    return null;
  }

  const user = data?.user;

  return (
    <>
      {/* Exact dxm.space top fade blur + floating frosted pill nav bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-40 h-28 bg-gradient-to-b from-black via-black/45 to-transparent"
      />
      <nav className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:pt-4">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#3b82f6] to-[#7425b0] flex items-center justify-center shadow-[0_0_24px_rgba(118,42,255,0.45)] border border-white/25">
              <svg className="h-4 w-4 text-white" viewBox="0 0 26 25" fill="none">
                <path
                  d="M0 24.796H25.8167L12.9083 0L0 24.796ZM12.9083 7.14967L14.3326 16.882C13.8721 16.7918 13.3926 16.7395 12.9083 16.7395C12.4241 16.7395 11.9446 16.7918 11.4841 16.882L12.9083 7.14967ZM6.69866 23.5854C7.0025 20.4283 9.67057 17.9501 12.9083 17.9501C16.1461 17.9501 18.8142 20.4283 19.118 23.5854H6.69866Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="font-extrabold italic uppercase text-lg sm:text-xl tracking-tight text-white">
              MOON PAATI
            </span>
          </Link>

          {/* Desktop Frosted Pill Nav + Specular Edge */}
          <div className="hidden lg:flex items-center gap-2 rounded-full bg-[#374151]/50 backdrop-blur-2xl border border-white/10 px-2 py-1.5 shiny-top">
            <ul className="flex items-center gap-0.5 px-2 text-sm font-medium">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="px-3.5 py-2 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="flex items-center gap-1.5 pl-2 border-l border-white/15">
              {/* Signature dxm.space animated equalizer sound button */}
              <button
                type="button"
                aria-label={audioOn ? "Mute audio" : "Unmute audio"}
                aria-pressed={audioOn}
                onClick={() => {
                  const next = !audioOn;
                  setAudioOn(next);
                  audioEngine.muted = !next;
                  if (next) playSfx("click");
                }}
                className={`w-11 h-11 rounded-full bg-[#374151]/55 border-t border-[#4b5563] flex items-center justify-center gap-[2px] hover:bg-gradient-to-br hover:from-[#3b82f6] hover:to-[#7425b0] transition-all cursor-pointer ${
                  audioOn ? "dxm-eq-playing" : ""
                }`}
              >
                {[0, 0.2, 0.35, 0.15, 0.45].map((delay, i) => (
                  <span
                    key={i}
                    className="dxm-eq-bar"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </button>

              {user && (
                <Link
                  href="/profile"
                  className="px-3.5 h-11 rounded-full bg-white/10 hover:bg-white/20 flex items-center text-xs font-semibold text-white transition-colors"
                >
                  {user.username}
                </Link>
              )}

              <Link href="/earth" className="dxm-btn-primary h-11 px-5 text-sm">
                <span>Play Now 🚀</span>
              </Link>
            </div>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <Link href="/earth" className="dxm-btn-primary h-10 px-4 text-xs">
              <span>Play Now</span>
            </Link>
            <button
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              onClick={() => setMenuOpen((o) => !o)}
              className="w-10 h-10 rounded-full bg-[#374151]/60 backdrop-blur-xl border border-white/15 flex items-center justify-center text-white"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Glass Dropdown */}
        {menuOpen && (
          <div className="lg:hidden mt-3 max-w-[1440px] mx-auto rounded-3xl bg-[#080e1d]/92 backdrop-blur-2xl border border-white/15 p-5 shadow-2xl">
            <ul className="flex flex-col divide-y divide-white/10">
              {NAV_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block py-3 text-base font-medium text-white/90 hover:text-[#b2d8f1]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-2">
              {user ? (
                <Link
                  href="/profile"
                  className="dxm-btn-secondary flex-1 h-11 text-sm"
                >
                  <span>Profile</span>
                </Link>
              ) : (
                <>
                  <Link href="/login" className="dxm-btn-secondary flex-1 h-11 text-sm">
                    <span>Log In</span>
                  </Link>
                  <Link href="/register" className="dxm-btn-primary flex-1 h-11 text-sm">
                    <span>Sign Up</span>
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}
