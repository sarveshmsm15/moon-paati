"use client";

import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

function getModelUrl(file: string): string {
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/moon-paati")) {
    return `/moon-paati/models/${file}`;
  }
  return `/models/${file}`;
}

export function GlbModel({
  file,
  scale = 1,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
}: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}) {
  const url = getModelUrl(file);
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  return (
    <primitive
      object={cloned}
      scale={scale}
      rotation={rotation}
      position={position}
      castShadow
      receiveShadow
    />
  );
}
