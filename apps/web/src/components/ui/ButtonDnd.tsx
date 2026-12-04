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
  const ev2Class =
    variant === "crimson"
      ? "ev2-custom red"
      : "ev2-custom stroke";

  const content = (
    <span className="relative z-10 font-orbitron uppercase tracking-[0.14em] text-xs font-bold text-white">
      {label}
    </span>
  );

  if (href && !disabled) {
    return (
      <Link
        href={href}
        onMouseEnter={() => playSfx("hover")}
        onClick={() => playSfx("click")}
        className={`${ev2Class} min-w-[200px] focus:outline-none ${className}`}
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
      className={`${ev2Class} min-w-[200px] focus:outline-none disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      {content}
    </button>
  );
}
