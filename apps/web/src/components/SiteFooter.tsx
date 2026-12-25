"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/play") return null;

  return (
    <footer className="bg-white text-black border-t-2 border-black pt-10 pb-9 px-5 sm:px-10">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center lg:items-start gap-1.5 text-center lg:text-left">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-[3px] bg-black text-[#ffe71c]">
              <svg className="h-3.5 w-3.5" viewBox="0 0 26 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M0 24.796H25.8167L12.9083 0L0 24.796ZM12.9083 7.14967L14.3326 16.882C13.8721 16.7918 13.3926 16.7395 12.9083 16.7395C12.4241 16.7395 11.9446 16.7918 11.4841 16.882L12.9083 7.14967ZM6.69866 23.5854C7.0025 20.4283 9.67057 17.9501 12.9083 17.9501C16.1461 17.9501 18.8142 20.4283 19.118 23.5854H6.69866Z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <span className="font-heading text-3xl font-extrabold uppercase tracking-[0.06em] text-black leading-none">
              MOON PAATI
            </span>
          </div>
          <p className="text-xs font-medium text-black/80">
            Built &amp; published by{" "}
            <a
              href="https://wildariontechnologies.win/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline text-black hover:text-[#fe2902] focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
            >
              Wildarion Technologies
            </a>{" "}
            • © 2026 All rights reserved.
          </p>
        </div>

        <nav
          aria-label="Legal and compliance links"
          className="flex flex-wrap items-center justify-center gap-4 sm:gap-5 rc-technical text-[11px] text-black"
        >
          <Link
            href="/privacy"
            className="hover:text-[#fe2902] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-[#fe2902] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          >
            Terms &amp; Conditions
          </Link>
          <Link
            href="/cookies"
            className="hover:text-[#fe2902] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          >
            Cookie Policy
          </Link>
          <Link
            href="/refund"
            className="hover:text-[#fe2902] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-black"
          >
            Refund Policy
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event("mp-reset-cookie-consent"))}
            className="px-3.5 py-1.5 rounded-[3px] border-2 border-black bg-[#ffe71c] hover:bg-[#ff5598] text-black rc-technical text-[11px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
          >
            Clear Cookie Consent
          </button>
        </nav>
      </div>
    </footer>
  );
}
