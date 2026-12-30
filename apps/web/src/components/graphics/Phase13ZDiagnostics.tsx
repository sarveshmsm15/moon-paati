"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { detectGraphicsTier } from "./Phase13ZEnvironment";

declare global {
  interface Window {
    __MP_GFX_13Z__?: {
      sceneName: string;
      tier: string;
      drawCalls: number;
      triangles: number;
      geometries: number;
      textures: number;
      fpsEstimate: number;
      updatedAt: number;
    };
  }
}

/**
 * Zero-allocation live renderer diagnostics attached to window.__MP_GFX_13Z__
 * for Playwright performance profiling and release QA.
 */
export function Phase13ZDiagnostics({ sceneName }: { sceneName: string }) {
  const { gl } = useThree();
  const accRef = useRef({ elapsed: 0, frames: 0, tier: "desktop" });

  useEffect(() => {
    accRef.current.tier = detectGraphicsTier();
  }, []);

  useFrame((_, delta) => {
    const a = accRef.current;
    a.elapsed += delta;
    a.frames += 1;
    if (a.elapsed < 0.75) return;
    const fps = Math.round(a.frames / Math.max(a.elapsed, 0.001));
    a.elapsed = 0;
    a.frames = 0;
    if (typeof window !== "undefined") {
      window.__MP_GFX_13Z__ = {
        sceneName,
        tier: a.tier,
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
        geometries: gl.info.memory.geometries,
        textures: gl.info.memory.textures,
        fpsEstimate: fps,
        updatedAt: Date.now(),
      };
    }
  });

  return null;
}
