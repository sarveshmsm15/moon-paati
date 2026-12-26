"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname?.startsWith("/play")) return null;

  return (
    <footer
      className="border-t pt-10 pb-9 px-5 sm:px-8 transition-colors"
      style={{
        backgroundColor: "var(--mm-backdrop)",
        borderColor: "var(--mm-line)",
        color: "var(--mm-ink)",
      }}
    >
      <div className="max-w-7xl mx-auto">
        <div className="bfcm-rule mb-8" />
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="flex flex-col items-center lg:items-start gap-1.5 text-center lg:text-left">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-[#FB6B58] bfcm-pulse" />
              <span className="text-lg font-extrabold uppercase tracking-[-0.02em] leading-none">
                MOON PAATI
              </span>
            </div>
            <p className="text-xs font-medium" style={{ color: "var(--mm-ink-2)" }}>
              Built &amp; published by{" "}
              <a
                href="https://wildariontechnologies.win/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold underline hover:text-[#F55706]"
                style={{ color: "var(--mm-ink)" }}
              >
                Wildarion Technologies
              </a>{" "}
              • © 2026 All rights reserved.
            </p>
          </div>

          <nav
            aria-label="Legal and compliance links"
            className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 bfcm-mono text-[11px] uppercase tracking-[0.04em]"
          >
            <Link href="/privacy" className="hover:text-[#C288F7] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-[#C288F7] transition-colors">
              Terms &amp; Conditions
            </Link>
            <Link href="/cookies" className="hover:text-[#C288F7] transition-colors">
              Cookie Policy
            </Link>
            <Link href="/refund" className="hover:text-[#C288F7] transition-colors">
              Refund Policy
            </Link>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("mp-reset-cookie-consent"))}
              className="px-3 py-1.5 rounded-full bg-[#F4E9C2] text-[#4F6BE0] border border-[#161616] hover:bg-[#CAE5D7] hover:text-[#003E2D] text-[10px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
            >
              Clear Cookie Consent
            </button>
          </nav>
        </div>
      </div>
    </footer>
  );
}
