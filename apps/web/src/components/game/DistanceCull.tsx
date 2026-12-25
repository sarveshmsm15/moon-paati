"use client";

import React, { useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";

interface DistanceCullProps {
  center: [number, number, number];
  maxDist?: number;
  children: React.ReactNode;
}

/**
 * Streams heavy 3D landmark/zone subtrees in and out based on camera/player distance
 * so mobile, tablet, and desktop GPUs stay fast even with 30+ detailed 3D models.
 */
export function DistanceCull({ center, maxDist = 115, children }: DistanceCullProps) {
  const { camera } = useThree();
  const [mounted, setMounted] = useState(false);
  const mountedRef = useRef(false);
  const accRef = useRef(0);

  useFrame((_, delta) => {
    accRef.current += delta;
    if (accRef.current < 0.25) return;
    accRef.current = 0;

    const dx = camera.position.x - center[0];
    const dz = camera.position.z - center[2];
    const d = Math.hypot(dx, dz);

    if (!mountedRef.current && d < maxDist) {
      mountedRef.current = true;
      setMounted(true);
    } else if (mountedRef.current && d > maxDist + 28) {
      mountedRef.current = false;
      setMounted(false);
    }
  });

  if (!mounted) return null;
  return <>{children}</>;
}
