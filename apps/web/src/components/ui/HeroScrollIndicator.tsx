import React from "react";

export function HeroScrollIndicator() {
  return (
    <div aria-hidden="true" className="flex flex-col items-center gap-1 select-none opacity-85">
      <svg width="19" height="68" viewBox="0 0 19 68" fill="none">
        <circle className="scroll-dot-1" cx="9.327" cy="10" r="1.1" fill="#BDD6E6" />
        <circle className="scroll-dot-2" cx="9.327" cy="22" r="1.1" fill="#BDD6E6" />
        <circle className="scroll-dot-3" cx="9.327" cy="34" r="1.1" fill="#BDD6E6" />
        <path
          d="M9.23355 48.835C9.51335 48.835 9.79316 48.804 10.0626 48.731C12.1352 48.182 15.9592 46.41 18.1044 45.229L18.4775 45.985C12.7466 49.239 10.3839 60.587 9.56517 66.089H8.91229C8.0936 60.587 5.73081 49.239 0 45.985L0.362709 45.229C2.49751 46.41 6.32151 48.182 8.4045 48.731C8.67394 48.804 8.95374 48.835 9.23355 48.835Z"
          fill="#BDD6E6"
        />
      </svg>
      <span className="font-condensed text-[10px] tracking-[0.28em] text-[#BDD6E6]">SCROLL</span>
    </div>
  );
}
