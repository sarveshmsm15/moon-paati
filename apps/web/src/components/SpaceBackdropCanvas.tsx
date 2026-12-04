"use client";

import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Float } from "@react-three/drei";
import type * as THREE from "three";

function RotatingMoonAndStation() {
  const moonRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (moonRef.current) {
      moonRef.current.rotation.y += delta * 0.06;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.08;
    }
  });

  return (
    <group position={[3.2, -0.4, -4]}>
      <Float speed={1.4} rotationIntensity={0.2} floatIntensity={0.35}>
        <mesh ref={moonRef}>
          <sphereGeometry args={[2.2, 48, 48]} />
          <meshStandardMaterial
            color="#9EA8B8"
            roughness={0.9}
            metalness={0.05}
          />
        </mesh>
        {/* Golden lunar dome beacon */}
        <mesh position={[-0.7, 1.85, 0.9]}>
          <sphereGeometry args={[0.28, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#DE8435" emissive="#DE8435" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[3.1, 0.015, 12, 96]} />
          <meshBasicMaterial color="#BDD6E6" transparent opacity={0.35} />
        </mesh>
      </Float>
    </group>
  );
}

export function SpaceBackdropCanvas() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    >
      <Canvas camera={{ position: [0, 0, 7], fov: 45 }} dpr={[1, 1.5]}>
        <color attach="background" args={["#070B14"]} />
        <fog attach="fog" args={["#070B14", 8, 24]} />
        <ambientLight intensity={0.35} color="#BDD6E6" />
        <directionalLight position={[-6, 5, 4]} intensity={1.8} color="#F4EFE6" />
        <pointLight position={[2.5, 2, 2]} intensity={1.4} color="#DE8435" />
        <Stars radius={60} depth={40} count={2200} factor={3.2} saturation={0.15} fade speed={0.4} />
        <RotatingMoonAndStation />
      </Canvas>
    </div>
  );
}
