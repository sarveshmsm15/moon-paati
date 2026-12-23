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
      className="fixed bottom-4 left-4 right-4 z-[70] max-w-2xl mx-auto bg-[#F9F9ED] text-[#212121] border-4 border-[#212121] rounded-2xl p-4 sm:p-5 shadow-[0_8px_0_0_#212121] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="space-y-1 text-xs sm:text-sm">
        <p className="font-display font-bold uppercase tracking-wide text-[#212121]">
          Cookies &amp; Privacy Notice
        </p>
        <p className="text-[#212121]/85 leading-snug">
          We use essential cookies for sign-in and consent preferences. Read our{" "}
          <Link href="/privacy" className="underline font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]">
            Privacy
          </Link>
          ,{" "}
          <Link href="/cookies" className="underline font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]">
            Cookies
          </Link>
          , and{" "}
          <Link href="/terms" className="underline font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]">
            Terms
          </Link>
          .
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={() => save("essential")}
          className="px-3.5 py-2 rounded-full border-2 border-[#212121] bg-white hover:bg-[#C2EFFF] text-[#212121] font-display text-xs font-bold uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212121]"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => save("all")}
          className="px-4 py-2 rounded-full border-2 border-[#212121] bg-[#FFD400] hover:bg-[#FFE14C] text-[#212121] font-display text-xs font-bold uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212121]"
        >
          Accept All
        </button>
        <button
          type="button"
          aria-label="Clear and dismiss cookie notice"
          onClick={() => save("essential")}
          className="px-2.5 py-2 rounded-full border-2 border-[#212121] bg-[#212121] text-white font-display text-xs font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
