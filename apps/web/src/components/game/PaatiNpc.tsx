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
      <Html position={[0, 2.35, 0]} center distanceFactor={10}>
        <div className="px-2 py-0.5 bg-[#000015]/85 border border-[#F59E0B]/70 rounded text-[9px] font-orbitron font-bold text-[#FCD052] whitespace-nowrap shadow-lg pointer-events-none">
          PAATI • HEAD CHEF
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
