"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/play") return null;

  return (
    <footer className="bg-[#212121] text-[#FFFFF5] border-t-4 border-[#FFD400] py-10 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left space-y-1">
          <p className="font-display text-lg font-bold tracking-wide text-[#FFD400]">
            MOON PAATI
          </p>
          <p className="text-xs text-[#FFFFF5]/85">
            Built &amp; published by{" "}
            <a
              href="https://wildariontechnologies.win/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline text-[#C2EFFF] hover:text-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD400]"
            >
              Wildarion Technologies
            </a>
            {" "}• © 2026 All rights reserved.
          </p>
        </div>

        <nav aria-label="Legal and compliance links" className="flex flex-wrap items-center justify-center gap-4 text-xs font-display font-bold uppercase tracking-wider">
          <Link href="/privacy" className="hover:text-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD400]">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD400]">
            Terms &amp; Conditions
          </Link>
          <Link href="/cookies" className="hover:text-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD400]">
            Cookie Policy
          </Link>
          <Link href="/refund" className="hover:text-[#FFD400] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FFD400]">
            Refund Policy
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("mp-reset-cookie-consent"))}
            className="px-3 py-1 rounded-full border border-[#FFD400]/60 text-[#FFD400] hover:bg-[#FFD400] hover:text-[#212121] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD400]"
          >
            Clear Cookie Consent
          </button>
        </nav>
      </div>
    </footer>
  );
}
