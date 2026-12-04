"use client";

import React from "react";
import Link from "next/link";
import { playSfx } from "@/lib/audio";

interface ButtonDndProps {
  label: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "primary" | "crimson";
  className?: string;
}

export function ButtonDnd({
  label,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = "",
}: ButtonDndProps) {
  const strokeAccent = variant === "crimson" ? "#E40712" : "#DE8435";

  const content = (
    <div className="relative inline-flex items-center justify-center px-10 py-3 min-w-[220px] select-none">
      {/* Edge ornaments */}
      <span
        aria-hidden="true"
        className="absolute left-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full border border-[#BDD6E6]/70"
      />
      <span
        aria-hidden="true"
        className="absolute right-2 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full border border-[#BDD6E6]/70"
      />
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 293 43"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M156.749 5.58826H270.348C274.992 5.58826 278.749 9.35149 278.749 13.9895V42.5787H22.1668C17.5226 42.5787 13.7656 38.8155 13.7656 34.1775V5.58826H139.248"
          fill="rgba(17, 23, 38, 0.78)"
        />
        <path
          d="M156.749 5.58826H270.348C274.992 5.58826 278.749 9.35149 278.749 13.9895V42.5787H22.1668C17.5226 42.5787 13.7656 38.8155 13.7656 34.1775V5.58826H139.248"
          fill="none"
          stroke="rgba(189, 214, 230, 0.45)"
          strokeWidth="1"
        />
        <path
          className="btn-dnd-frame-dash"
          pathLength={100}
          d="M156.749 5.58826H270.348C274.992 5.58826 278.749 9.35149 278.749 13.9895V42.5787H22.1668C17.5226 42.5787 13.7656 38.8155 13.7656 34.1775V5.58826H139.248"
          fill="none"
          stroke={strokeAccent}
          strokeWidth="1.6"
        />
      </svg>
      <span className="relative z-10 font-condensed uppercase tracking-[0.18em] text-sm font-bold text-[#F4EFE6] group-hover:text-[#DE8435] transition-colors">
        {label}
      </span>
    </div>
  );

  if (href && !disabled) {
    return (
      <Link
        href={href}
        onMouseEnter={() => playSfx("hover")}
        onClick={() => playSfx("click")}
        className={`btn-dnd group inline-block focus:outline-none ${className}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onMouseEnter={() => !disabled && playSfx("hover")}
      onClick={() => {
        if (!disabled) {
          playSfx("click");
          onClick?.();
        }
      }}
      className={`btn-dnd group inline-block focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
    >
      {content}
    </button>
  );
}
