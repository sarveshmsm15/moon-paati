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
      armRef.current.rotation.z = -0.35 + Math.sin(t * 2.4) * 0.22;
    }
    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * 0.7) * 0.18;
    }
  });

  return (
    <group position={position}>
      <Html position={[0, 2.45, 0]} center distanceFactor={14}>
        <div className="px-2.5 py-0.5 bg-[#111726]/90 border border-[#DE8435] text-[11px] font-display font-bold text-[#DE8435] whitespace-nowrap shadow-lg">
          PAATI (Head Chef)
        </div>
      </Html>

      {/* Red Sneakers */}
      <mesh position={[-0.14, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.14, 0.12, 0.26]} />
        <meshStandardMaterial color="#991B1B" roughness={0.5} />
      </mesh>
      <mesh position={[0.14, 0.08, 0.05]} castShadow>
        <boxGeometry args={[0.14, 0.12, 0.26]} />
        <meshStandardMaterial color="#991B1B" roughness={0.5} />
      </mesh>

      {/* Magenta-Purple Silk Saree Lower Drape */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.27, 0.39, 0.96, 18]} />
        <meshStandardMaterial color="#9D174D" roughness={0.55} />
      </mesh>
      {/* Golden Zari Border */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.38, 0.395, 0.14, 18]} />
        <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.3} />
      </mesh>

      {/* Blouse & Saree Pallu */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.23, 0.27, 0.44, 18]} />
        <meshStandardMaterial color="#BE185D" roughness={0.55} />
      </mesh>

      {/* Navy Tech-Apron with Glowing Pot Emblem */}
      <mesh position={[0, 0.92, 0.22]} castShadow>
        <boxGeometry args={[0.38, 0.72, 0.06]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} />
      </mesh>
      <mesh position={[0, 1.05, 0.26]}>
        <cylinderGeometry args={[0.09, 0.1, 0.02, 12]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.2} />
      </mesh>

      {/* Head, Bindi, Gold Spectacles & Silver Hair Bun */}
      <group ref={headRef} position={[0, 1.64, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.23, 20, 20]} />
          <meshStandardMaterial color="#C68642" roughness={0.55} />
        </mesh>
        {/* Red Bindi */}
        <mesh position={[0, 0.08, 0.225]}>
          <sphereGeometry args={[0.022, 8, 8]} />
          <meshStandardMaterial color="#E40712" emissive="#E40712" emissiveIntensity={0.3} />
        </mesh>
        {/* Silver Hair & Bun */}
        <mesh position={[0, 0.14, -0.04]}>
          <sphereGeometry args={[0.225, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.08, -0.24]}>
          <sphereGeometry args={[0.115, 14, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.65} />
        </mesh>
        {/* Round Spectacles */}
        <mesh position={[-0.08, 0.02, 0.21]}>
          <torusGeometry args={[0.048, 0.01, 8, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.85} />
        </mesh>
        <mesh position={[0.08, 0.02, 0.21]}>
          <torusGeometry args={[0.048, 0.01, 8, 16]} />
          <meshStandardMaterial color="#FBBF24" metalness={0.85} />
        </mesh>
      </group>

      {/* Arms + Gold Bangles */}
      <mesh position={[-0.31, 1.18, 0.06]} rotation={[0.3, 0, 0.2]} castShadow>
        <capsuleGeometry args={[0.068, 0.34, 6, 10]} />
        <meshStandardMaterial color="#C68642" roughness={0.55} />
      </mesh>
      <mesh ref={armRef} position={[0.31, 1.24, 0.08]} castShadow>
        <capsuleGeometry args={[0.068, 0.34, 6, 10]} />
        <meshStandardMaterial color="#C68642" roughness={0.55} />
      </mesh>
    </group>
  );
}
