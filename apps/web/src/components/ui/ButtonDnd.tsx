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

/**
 * SuperPlay-styled 3D tactile pill button (yellow primary / magenta-pink accent).
 */
export function ButtonDnd({
  label,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "primary",
  className = "",
}: ButtonDndProps) {
  const btnClass =
    variant === "crimson"
      ? "sp-btn-yellow sp-shine px-7 py-3.5 text-sm sm:text-base uppercase tracking-wide inline-flex items-center justify-center"
      : "sp-btn-pink px-7 py-3.5 text-sm sm:text-base uppercase tracking-wide inline-flex items-center justify-center";

  if (href && !disabled) {
    return (
      <Link
        href={href}
        onMouseEnter={() => playSfx("hover")}
        onClick={() => playSfx("click")}
        className={`${btnClass} ${className}`}
      >
        {label}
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
      className={`${btnClass} disabled:opacity-45 disabled:cursor-not-allowed ${className}`}
    >
      {label}
    </button>
  );
}
