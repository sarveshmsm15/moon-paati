"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type ConsentChoice = "all" | "essential" | null;
const STORAGE_KEY = "mp_cookie_consent";

export function CookieConsentBanner() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<ConsentChoice>("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) as ConsentChoice;
      setChoice(saved === "all" || saved === "essential" ? saved : null);
    } catch {
      setChoice(null);
    }

    const onReset = () => {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      setChoice(null);
    };
    window.addEventListener("mp-reset-cookie-consent", onReset);
    return () => window.removeEventListener("mp-reset-cookie-consent", onReset);
  }, []);

  if (!mounted || choice !== null || pathname === "/play") return null;

  const save = (next: "all" | "essential") => {
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
    setChoice(next);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Cookie and data consent preferences"
      className="fixed bottom-4 left-4 right-4 z-[70] max-w-2xl mx-auto bg-black text-white border-2 border-white/25 rounded-[6px] p-4 sm:p-5 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1 text-xs sm:text-sm">
        <p className="rc-technical text-[#ffe71c]">// Cookies &amp; Privacy Notice</p>
        <p className="text-white/80 leading-snug">
          We use essential cookies for sign-in and consent preferences. Read our{" "}
          <Link href="/privacy" className="underline text-white hover:text-[#ffe71c]">
            Privacy
          </Link>
          ,{" "}
          <Link href="/cookies" className="underline text-white hover:text-[#ffe71c]">
            Cookies
          </Link>
          , and{" "}
          <Link href="/terms" className="underline text-white hover:text-[#ffe71c]">
            Terms
          </Link>
          .
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => save("essential")}
          className="px-3.5 py-2 rounded-[3px] border border-white/40 bg-transparent hover:bg-white hover:text-black text-white rc-technical text-[11px] transition-colors"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => save("all")}
          className="px-4 py-2 rounded-[3px] border border-black bg-[#ffe71c] hover:bg-[#ff5598] text-black rc-technical text-[11px] transition-colors"
        >
          Accept All
        </button>
        <button
          type="button"
          aria-label="Clear and dismiss cookie notice"
          onClick={() => save("essential")}
          className="px-2.5 py-2 rounded-[3px] border border-white/30 bg-white/10 hover:bg-white hover:text-black text-white text-xs font-bold transition-colors"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
