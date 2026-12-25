"use client";

import React from "react";
import Link from "next/link";
import { playSfx } from "@/lib/audio";

interface RechabiteFlipButtonProps {
  label: string;
  href?: string;
  onClick?: () => void;
  frontBg?: string;
  frontText?: string;
  hoverBg?: string;
  hoverText?: string;
  dir?: 1 | -1;
  size?: "sm" | "md" | "lg";
  className?: string;
  icon?: React.ReactNode;
}

/**
 * Signature 3D cube-flip button matching therechabite.com.au's
 * preserve-3d rotateX hover mechanic with crisp black borders.
 */
export function RechabiteFlipButton({
  label,
  href,
  onClick,
  frontBg = "#ffffff",
  frontText = "#000000",
  hoverBg = "#ffe71c",
  hoverText = "#000000",
  dir = 1,
  size = "md",
  className = "",
  icon,
}: RechabiteFlipButtonProps) {
  const faceHeight = size === "lg" ? "3.75rem" : size === "sm" ? "2.6rem" : "3.25rem";
  const textSize = size === "lg" ? "text-sm sm:text-base" : size === "sm" ? "text-[11px]" : "text-xs sm:text-sm";

  const inner = (
    <span
      className="rc-flip-inner"
      style={{ ["--face" as string]: faceHeight, ["--dir" as string]: dir }}
    >
      <span
        className={`rc-flip-front rounded-[4px] border-2 border-black px-6 gap-2 rc-technical ${textSize} font-bold whitespace-nowrap`}
        style={{ backgroundColor: frontBg, color: frontText }}
      >
        {icon}
        <span>{label}</span>
      </span>
      <span
        className={`rc-flip-reveal rounded-[4px] border-2 border-black px-6 gap-2 rc-technical ${textSize} font-bold whitespace-nowrap`}
        style={{ backgroundColor: hoverBg, color: hoverText }}
      >
        {icon}
        <span>{label}</span>
      </span>
    </span>
  );

  const wrapperClass = `rc-flip rc-flip-tilt inline-block min-w-0 cursor-pointer select-none ${className}`;
  const wrapperStyle: React.CSSProperties = {
    ["--face" as string]: faceHeight,
    ["--dir" as string]: dir,
  };

  if (href) {
    return (
      <Link
        href={href}
        onClick={() => {
          playSfx("click");
          onClick?.();
        }}
        className={wrapperClass}
        style={wrapperStyle}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        playSfx("click");
        onClick?.();
      }}
      className={wrapperClass}
      style={wrapperStyle}
    >
      {inner}
    </button>
  );
}
