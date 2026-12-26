"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Menu, Moon, Rocket, Sun, Volume2, VolumeX, X, ArrowUpRight } from "lucide-react";
import { audioEngine, playSfx } from "@/lib/audio";

const NAV_LINKS = [
  { label: "Live Telemetry", href: "/#telemetry" },
  { label: "26+ Cities", href: "/#worlds" },
  { label: "Crew Roster", href: "/#crew" },
  { label: "12-Dish Menu", href: "/#menu" },
  { label: "Mini-Game Arcade", href: "/arcade" },
  { label: "Leaderboard", href: "/leaderboard" },
  { label: "Controls & Help", href: "/help" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [muted, setMuted] = useState(false);
  const [clock, setClock] = useState("LIVE • UTC");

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
    const initial =
      (document.documentElement.getAttribute("data-theme") as "light" | "dark") || "dark";
    setTheme(initial);

    const updateClock = () => {
      const d = new Date();
      const day = d.toUTCString().slice(0, 11).toUpperCase();
      const hh = String(d.getUTCHours()).padStart(2, "0");
      const mm = String(d.getUTCMinutes()).padStart(2, "0");
      setClock(`${day} — ${hh}:${mm} UTC`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 30000);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
      if (
        (e.key === "t" || e.key === "T") &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
      ) {
        toggleTheme();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("mp-site-theme", next);
      } catch {
        // ignore storage restrictions
      }
      window.dispatchEvent(new CustomEvent("mp-theme-change", { detail: next }));
      return next;
    });
  };

  if (pathname?.startsWith("/play")) {
    return null;
  }

  const user = data?.user;

  return (
    <>
      {/* Exact bfcm.shopify.com minimal floating corner chrome — zero cluttered nav bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-5 sm:px-8 pt-4 sm:pt-5 flex items-start justify-between">
        {/* Top-left lockup: Brand + Coral Live Pulse Dot + UTC Timestamp */}
        <Link
          href="/"
          className="pointer-events-auto group flex flex-col gap-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          <div className="flex items-center gap-2.5">
            <span
              className="inline-flex items-center justify-center w-6 h-6 rounded-[4px]"
              style={{ backgroundColor: "var(--mm-ink)", color: "var(--mm-backdrop)" }}
            >
              <svg className="h-3.5 w-3.5" viewBox="0 0 26 25" fill="none">
                <path
                  d="M0 24.796H25.8167L12.9083 0L0 24.796ZM12.9083 7.14967L14.3326 16.882C13.8721 16.7918 13.3926 16.7395 12.9083 16.7395C12.4241 16.7395 11.9446 16.7918 11.4841 16.882L12.9083 7.14967ZM6.69866 23.5854C7.0025 20.4283 9.67057 17.9501 12.9083 17.9501C16.1461 17.9501 18.8142 20.4283 19.118 23.5854H6.69866Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="font-extrabold text-lg sm:text-xl tracking-[-0.03em] leading-none uppercase">
              Moon Paati
            </span>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-[0.06em] uppercase border"
              style={{ borderColor: "var(--mm-line)", backgroundColor: "var(--mm-backdrop)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#FB6B58] bfcm-pulse" />
              LIVE
            </span>
          </div>
          <span
            className="bfcm-mono text-[10px] sm:text-[11px] font-semibold tracking-[0.04em] pl-8"
            style={{ color: "var(--mm-ink-2)" }}
          >
            {clock}
          </span>
        </Link>

        {/* Top-right: Circular Theme Toggle + Minimal Menu Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title="Toggle Light / Dark theme (T)"
            onClick={() => {
              playSfx("click");
              toggleTheme();
            }}
            className="w-9 h-9 rounded-full border flex items-center justify-center transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: "var(--mm-backdrop)",
              borderColor: "var(--mm-line)",
              color: "var(--mm-ink)",
            }}
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          <button
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => {
              playSfx("click");
              setMenuOpen((v) => !v);
            }}
            className="h-9 px-3 rounded-full border flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] transition-transform hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: "var(--mm-ink)",
              borderColor: "var(--mm-ink)",
              color: "var(--mm-backdrop)",
            }}
          >
            {menuOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </header>

      {/* Clean Slide-Over Navigation Drawer */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={() => setMenuOpen(false)}
        >
          <nav
            aria-label="Primary Navigation"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm h-full pt-24 pb-8 px-6 border-l flex flex-col justify-between overflow-y-auto"
            style={{
              backgroundColor: "var(--mm-backdrop)",
              borderColor: "var(--mm-line)",
              color: "var(--mm-ink)",
            }}
          >
            <div className="space-y-6">
              <div className="bfcm-section-label" style={{ color: "var(--mm-ink-2)" }}>
                NAVIGATION • 2400M UNIVERSE
              </div>
              <div className="bfcm-rule" />

              <ul className="space-y-1.5">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center justify-between py-2.5 px-3 rounded-lg font-bold text-lg tracking-[-0.02em] hover:bg-[#C288F7] hover:text-[#2B0037] transition-colors"
                    >
                      <span>{item.label}</span>
                      <ArrowUpRight className="w-4 h-4 opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="bfcm-rule" />

              <div className="flex flex-col gap-2.5">
                <Link
                  href="/play?mode=solo"
                  className="flex items-center justify-center gap-2 py-3 px-4 rounded-full font-extrabold text-sm uppercase tracking-[0.04em] bg-[#F4E9C2] text-[#4F6BE0] border-2 border-[#161616] hover:bg-[#CAE5D7] hover:text-[#003E2D] transition-colors"
                >
                  <Rocket className="w-4 h-4" />
                  Launch 3D Moon Game
                </Link>

                {user ? (
                  <Link
                    href="/profile"
                    className="py-2.5 px-4 rounded-full border text-center text-xs font-bold uppercase tracking-[0.06em]"
                    style={{ borderColor: "var(--mm-line)" }}
                  >
                    Profile • {user.username}
                  </Link>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/login"
                      className="py-2.5 px-3 rounded-full border text-center text-xs font-bold uppercase tracking-[0.05em]"
                      style={{ borderColor: "var(--mm-line)" }}
                    >
                      Log In
                    </Link>
                    <Link
                      href="/register"
                      className="py-2.5 px-3 rounded-full text-center text-xs font-bold uppercase tracking-[0.05em] bg-[#C288F7] text-[#2B0037]"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between pt-6 border-t" style={{ borderColor: "var(--mm-line)" }}>
              <button
                type="button"
                onClick={() => {
                  const next = !muted;
                  setMuted(next);
                  audioEngine.muted = next;
                }}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                style={{ color: "var(--mm-ink-2)" }}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                {muted ? "Sound Off" : "Sound On"}
              </button>
              <span className="bfcm-mono text-[10px]" style={{ color: "var(--mm-ink-2)" }}>
                197 GLB • 60 FPS
              </span>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
