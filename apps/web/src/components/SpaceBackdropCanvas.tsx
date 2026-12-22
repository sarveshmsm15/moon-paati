"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Stars, Float } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

function RotatingMoonAndStation() {
  const moonRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [moonTex, setMoonTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath("/images/moon-globe.jpg"), (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      setMoonTex(tex);
    });
  }, []);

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
          <sphereGeometry args={[2.25, 48, 48]} />
          <meshStandardMaterial
            key={moonTex ? "bg-moon-tex" : "bg-moon-raw"}
            map={moonTex}
            color={moonTex ? "#FFFFFF" : "#9EA8B8"}
            roughness={0.92}
            metalness={0.05}
          />
        </mesh>
        {/* EV2 Crimson lunar dome beacon */}
        <mesh position={[-0.7, 1.88, 0.9]}>
          <sphereGeometry args={[0.24, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#D91F40" emissive="#D91F40" emissiveIntensity={1.8} />
        </mesh>
        <mesh ref={ringRef} rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[3.15, 0.015, 12, 96]} />
          <meshBasicMaterial color="#8840E6" transparent opacity={0.45} />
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
        <color attach="background" args={["#000015"]} />
        <fog attach="fog" args={["#000015", 8, 24]} />
        <ambientLight intensity={0.45} color="#BDD6E6" />
        <directionalLight position={[-6, 5, 4]} intensity={2.0} color="#FFFFFF" />
        <pointLight position={[2.5, 2, 2]} intensity={1.6} color="#D91F40" />
        <Stars radius={60} depth={40} count={2200} factor={3.2} saturation={0.15} fade speed={0.4} />
        <RotatingMoonAndStation />
      </Canvas>
    </div>
  );
}
