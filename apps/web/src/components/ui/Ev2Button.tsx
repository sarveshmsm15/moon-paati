"use client";

import React from "react";
import Link from "next/link";
import { playSfx } from "@/lib/audio";

interface Ev2HexButtonProps {
  label?: string;
  outText?: string;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
  variant?: "red" | "dark" | "gradient";
  size?: "sm" | "md" | "lg";
  icon?: React.ReactNode;
  className?: string;
  title?: string;
}

/**
 * EV2 signature hexagonal clipped button (`clip-path: url(#clipButton)`).
 * Supports both centered-label hex buttons (`.btn--red`, `.btn--dark`, `.lg`)
 * and icon-hex + external-label buttons (`.btn-clip` + `.btn-out-text`).
 */
export function Ev2HexButton({
  label,
  outText,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "red",
  size = "md",
  icon,
  className = "",
  title,
}: Ev2HexButtonProps) {
  const inner = (
    <>
      <div
        className={`btn-clip-icon ${variant} ${size} relative flex items-center justify-center shadow-[0_8px_28px_rgba(217,31,64,0.35)]`}
      >
        {icon ? (
          <span className="relative z-10 flex items-center justify-center text-white">
            {icon}
          </span>
        ) : null}
        {label && !outText ? (
          <span className="relative z-10 font-orbitron text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-white px-2 text-center leading-tight">
            {label}
          </span>
        ) : null}
      </div>
      {outText ? (
        <span className="font-orbitron text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-white/90 group-hover:text-[#D91F40] transition-colors text-left leading-snug max-w-[130px]">
          {outText}
        </span>
      ) : null}
    </>
  );

  const baseClass = `btn-clip group inline-flex items-center gap-3 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed ${className}`;

  if (href && !disabled) {
    return (
      <Link
        href={href}
        title={title ?? label ?? outText}
        onMouseEnter={() => playSfx("hover")}
        onClick={() => playSfx("click")}
        className={baseClass}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type={type}
      title={title ?? label ?? outText}
      disabled={disabled}
      onMouseEnter={() => !disabled && playSfx("hover")}
      onClick={() => {
        if (!disabled) {
          playSfx("click");
          onClick?.();
        }
      }}
      className={baseClass}
    >
      {inner}
    </button>
  );
}
