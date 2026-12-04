import React from "react";

export function Ev2SvgDefs() {
  return (
    <svg
      aria-hidden="true"
      width="0"
      height="0"
      style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }}
    >
      <defs>
        <clipPath id="clipButton" clipPathUnits="objectBoundingBox">
          <path d="M0.223,0.101 L0.021,0.511 C-0.01,0.574,-0.006,0.65,0.031,0.709 L0.166,0.918 C0.199,0.969,0.254,1,0.312,1 H0.637 C0.704,1,0.766,0.959,0.796,0.894 L0.982,0.489 C1,0.42,1,0.338,0.957,0.28 L0.787,0.066 C0.753,0.024,0.704,0,0.652,0 H0.38 C0.314,0,0.254,0.039,0.223,0.101" />
        </clipPath>
        <clipPath id="clipSVG" clipPathUnits="objectBoundingBox">
          <path d="M0.084,0.015 C0.09,0.005,0.097,0,0.105,0 H0.962 C0.965,0,0.968,0.003,0.971,0.007 L0.996,0.054 C0.999,0.058,1,0.064,1,0.071 V0.848 C1,0.865,0.996,0.881,0.99,0.892 L0.937,0.983 C0.931,0.994,0.923,1,0.915,1 H0.01 C0.004,1,0,0.992,0,0.982 V0.184 C0,0.169,0.003,0.155,0.009,0.144 L0.084,0.015" />
        </clipPath>
        <clipPath id="videoClip" clipPathUnits="objectBoundingBox">
          <path d="M0,0.024 C0,0.011,0.005,0,0.01,0 H0.99 C0.995,0,1,0.011,1,0.024 V0.976 C1,0.989,0.995,1,0.99,1 H0.01 C0.005,1,0,0.989,0,0.976 V0.024" />
        </clipPath>
        <clipPath id="planetMask1" clipPathUnits="objectBoundingBox">
          <path d="M0.998,0.913 L0.998,0 C0.95,0.015,0.88,0.008,0.81,0.012 C0.74,0.022,0.68,0.02,0.61,0.036 C0.54,0.031,0.48,0.04,0.41,0.042 C0.34,0.045,0.28,0.054,0.21,0.064 C0.14,0.068,0.07,0.079,-0.002,0.087 L-0.002,1 L0.998,1 L0.998,0.913" />
        </clipPath>
        <clipPath id="planetMask2" clipPathUnits="objectBoundingBox">
          <path d="M0,0.06 L0,0.96 C0.12,0.99,0.26,0.97,0.42,0.99 C0.58,0.97,0.74,0.99,0.88,0.97 C0.94,0.96,0.98,0.98,1,0.95 L1,0.04 C0.88,0.02,0.74,0.03,0.58,0.01 C0.42,0.03,0.26,0.01,0.12,0.03 C0.06,0.04,0.02,0.02,0,0.06 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}
