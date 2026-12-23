"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/play") return null;

  return (
    <footer className="sp-footer-slant bg-[#F9F9ED] text-[#212121] pt-16 pb-10 px-5 sm:px-10">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center lg:items-start gap-1.5 text-center lg:text-left">
          <div className="flex items-center gap-2.5">
            <span className="w-4 h-4 rounded-full bg-[#E61A66] border-2 border-[#212121]" />
            <span className="font-display text-2xl font-bold text-[#212121]">MOON PAATI</span>
          </div>
          <p className="text-xs font-semibold text-[#212121]/80">
            Built &amp; published by{" "}
            <a
              href="https://wildariontechnologies.win/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline text-[#212121] hover:text-[#E61A66] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]"
            >
              Wildarion Technologies
            </a>
            {" "}• © 2026 All rights reserved.
          </p>
        </div>

        <nav
          aria-label="Legal and compliance links"
          className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 text-xs sm:text-sm font-display font-bold text-[#212121]"
        >
          <Link
            href="/privacy"
            className="hover:text-[#E61A66] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-[#E61A66] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/cookies"
            className="hover:text-[#E61A66] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]"
          >
            Cookie Policy
          </Link>
          <Link
            href="/refund"
            className="hover:text-[#E61A66] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#E61A66]"
          >
            Refund Policy
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("mp-reset-cookie-consent"))}
            className="px-3.5 py-1.5 rounded-full border-2 border-[#212121] bg-[#FFD400] hover:bg-[#FFE14C] text-[#212121] text-xs font-display font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#212121]"
          >
            Clear Cookie Consent
          </button>
        </nav>
      </div>
    </footer>
  );
}
