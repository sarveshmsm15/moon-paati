"use client";

import React, { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";

interface DistanceCullProps {
  center: [number, number, number];
  maxDist?: number;
  children: React.ReactNode;
}

/**
 * Two-tier streaming DistanceCull (Phase 3 & 4 Performance Recovery):
 * - Staggered randomized check phase prevents 58+ hooks firing on the same frame.
 * - Uses squared distances (zero Math.hypot sqrt overhead).
 * - Toggles `group.visible` inside hysteresis buffer [maxDist, maxDist+185] to avoid
 *   expensive GLB clone/mount hitches when walking back and forth near city edges.
 * - Hard-unmounts only when far beyond `maxDist + 185` to cap live scene graph & VRAM.
 */
export function DistanceCull({ center, maxDist = 115, children }: DistanceCullProps) {
  const { camera } = useThree();
  const groupRef = useRef<any>(null);
  const [mounted, setMounted] = useState(false);
  const mountedRef = useRef(false);
  const visibleRef = useRef(false);
  const phaseRef = useRef(Math.random() * 0.45);
  const accRef = useRef(phaseRef.current);

  const loadSq = maxDist * maxDist;
  const hideDist = maxDist + 32;
  const hideSq = hideDist * hideDist;
  const unloadDist = maxDist + 185;
  const unloadSq = unloadDist * unloadDist;

  useFrame((_, delta) => {
    accRef.current += delta;
    if (accRef.current < 0.35) return;
    accRef.current = 0;

    const dx = camera.position.x - center[0];
    const dz = camera.position.z - center[2];
    const dSq = dx * dx + dz * dz;

    if (!mountedRef.current) {
      if (dSq < loadSq) {
        mountedRef.current = true;
        visibleRef.current = true;
        setMounted(true);
      }
      return;
    }

    if (dSq > unloadSq) {
      mountedRef.current = false;
      visibleRef.current = false;
      setMounted(false);
      return;
    }

    const shouldShow = dSq < hideSq;
    if (shouldShow !== visibleRef.current) {
      visibleRef.current = shouldShow;
      if (groupRef.current) {
        groupRef.current.visible = shouldShow;
      }
    }
  });

  if (!mounted) return null;
  return (
    <group ref={groupRef} visible={visibleRef.current}>
      {children}
    </group>
  );
}
