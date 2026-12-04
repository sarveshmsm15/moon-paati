"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";
import { GlbModel } from "./GlbModel";

export function PaatiNpc({ position }: { position: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.7) * 0.16;
    }
  });

  return (
    <group position={position}>
      <Html position={[0, 2.45, 0]} center distanceFactor={14}>
        <div className="px-2.5 py-0.5 bg-[#111726]/90 border border-[#DE8435] text-[11px] font-display font-bold text-[#DE8435] whitespace-nowrap shadow-lg">
          PAATI (Head Chef)
        </div>
      </Html>
      <group ref={groupRef}>
        <Suspense fallback={null}>
          <GlbModel file="paati.glb" />
        </Suspense>
      </group>
    </group>
  );
}
