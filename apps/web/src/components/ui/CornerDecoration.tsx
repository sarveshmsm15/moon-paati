import React from "react";

interface CornerDecorationProps {
  position?: "top-right" | "top-left";
  color?: string;
  className?: string;
}

export function CornerDecoration({
  position = "top-right",
  color = "#DE8435",
  className = "",
}: CornerDecorationProps) {
  const isLeft = position === "top-left";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-8 ${isLeft ? "-left-8 -scale-x-100" : "-right-8"} w-44 opacity-90 ${className}`}
      style={{ color, mixBlendMode: "color-dodge" }}
    >
      <svg width="100%" height="auto" viewBox="0 0 326 105" fill="none">
        <path d="M3.89844 35.589L270.358 35.589" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="2.075" cy="35.589" r="1.825" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="16.676" cy="35.589" r="6.388" stroke="currentColor" strokeWidth="0.9" />
        <path
          d="M270.358 35.7125C270.358 35.7125 270.623 19.3916 287.315 19.1652C289.603 19.1336 291.86 19.576 293.953 20.4923C297.03 21.8458 301.231 24.5423 302.916 29.5665C305.713 37.9033 303 43.628 299.361 47.2461"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <circle cx="297.739" cy="45.413" r="2.34" stroke="currentColor" strokeWidth="0.9" />
        <circle cx="287.63" cy="36.229" r="1.369" stroke="currentColor" strokeWidth="0.9" />
        <path d="M287.696 104.941L287.696 37.4139" stroke="currentColor" strokeWidth="0.9" />
      </svg>
    </div>
  );
}
