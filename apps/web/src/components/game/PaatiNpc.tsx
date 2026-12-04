"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";

export function PaatiNpc({ position }: { position: [number, number, number] }) {
  const armRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (armRef.current) {
      armRef.current.rotation.z = -0.35 + Math.sin(t * 2.5) * 0.25;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.8) * 0.2;
    }
  });

  return (
    <group position={position}>
      <Html position={[0, 2.35, 0]} center distanceFactor={12}>
        <div className="px-2.5 py-0.5 bg-[#111726]/90 border border-[#DE8435] text-[11px] font-display font-bold text-[#DE8435] whitespace-nowrap shadow-lg">
          PAATI (Head Chef)
        </div>
      </Html>

      {/* Saree Skirt / Lower Drape */}
      <mesh position={[0, 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.26, 0.38, 1.0, 16]} />
        <meshStandardMaterial color="#991B1B" roughness={0.7} />
      </mesh>
      {/* Golden Zari Border */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.37, 0.385, 0.12, 16]} />
        <meshStandardMaterial color="#DE8435" metalness={0.5} roughness={0.3} />
      </mesh>

      {/* Blouse & Pallu */}
      <mesh position={[0, 1.18, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.26, 0.45, 16]} />
        <meshStandardMaterial color="#DE8435" roughness={0.6} />
      </mesh>

      {/* Head, Glasses & Hair Bun */}
      <group ref={headRef} position={[0, 1.62, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.23, 20, 20]} />
          <meshStandardMaterial color="#C68642" roughness={0.6} />
        </mesh>
        {/* Silver Hair & Bun */}
        <mesh position={[0, 0.14, -0.04]}>
          <sphereGeometry args={[0.22, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.08, -0.24]}>
          <sphereGeometry args={[0.11, 14, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.7} />
        </mesh>
        {/* Spectacles */}
        <mesh position={[-0.08, 0.02, 0.21]}>
          <torusGeometry args={[0.045, 0.01, 8, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.8} />
        </mesh>
        <mesh position={[0.08, 0.02, 0.21]}>
          <torusGeometry args={[0.045, 0.01, 8, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.8} />
        </mesh>
      </group>

      {/* Waving Arm with Ladle */}
      <mesh ref={armRef} position={[0.3, 1.25, 0.08]} castShadow>
        <capsuleGeometry args={[0.07, 0.35, 6, 10]} />
        <meshStandardMaterial color="#C68642" roughness={0.6} />
      </mesh>
    </group>
  );
}
