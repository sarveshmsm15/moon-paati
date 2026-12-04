import React from "react";

export function OrnateDivider() {
  return (
    <div aria-hidden="true" className="flex justify-center my-2">
      <svg width="120" height="8" viewBox="0 0 87 5" fill="none">
        <path d="M41.25 2.25L0.25 2.25" stroke="url(#div_l)" strokeWidth="0.7" strokeLinecap="round" />
        <path d="M45.25 2.25L86.25 2.25" stroke="url(#div_r)" strokeWidth="0.7" strokeLinecap="round" />
        <circle cx="43.25" cy="2.25" r="2" stroke="#E40712" strokeWidth="0.7" />
        <defs>
          <linearGradient id="div_l" x1="5" y1="2.25" x2="39.6" y2="2.25" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E40712" stopOpacity="0" />
            <stop offset="1" stopColor="#E40712" />
          </linearGradient>
          <linearGradient id="div_r" x1="81" y1="2.25" x2="46.8" y2="2.25" gradientUnits="userSpaceOnUse">
            <stop stopColor="#E40712" stopOpacity="0" />
            <stop offset="1" stopColor="#E40712" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
