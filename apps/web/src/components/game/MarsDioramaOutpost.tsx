"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import type * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { ModelErrorBoundary } from "./GlbModel";

export const MARS_OUTPOST_POS: [number, number, number] = [135, 0, 135];

function AnimatedMarsDiorama() {
  const url = getAssetPath("/models/user_mars_diorama.glb");
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = false;
        mesh.receiveShadow = false;
      }
    });
    return copy;
  }, [scene]);

  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!names.length) return;
    const clip = actions[names[0]];
    if (!clip) return;
    clip.reset().fadeIn(0.25).play();
    return () => {
      clip.fadeOut(0.2);
    };
  }, [actions, names]);

  return (
    <group ref={groupRef} scale={[2.6, 2.6, 2.6]} position={[0, 1.85, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

export function MarsDioramaOutpost() {
  return (
    <group position={MARS_OUTPOST_POS}>
      <pointLight position={[0, 8, 0]} intensity={2.6} distance={28} color="#FB923C" />

      {/* Mars Outpost Landing Deck */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[11.5, 12.2, 0.14, 40]} />
        <meshStandardMaterial color="#1E1B18" metalness={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[11.4, 0.12, 10, 56]} />
        <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={1.6} />
      </mesh>

      {/* Animated Low-Poly Mars Diorama */}
      <ModelErrorBoundary fallback={null} label="user_mars_diorama.glb">
        <Suspense fallback={null}>
          <AnimatedMarsDiorama />
        </Suspense>
      </ModelErrorBoundary>

      <Html position={[0, 10.5, 0]} center distanceFactor={20}>
        <div className="px-3 py-1 bg-[#1A0D06]/90 border-2 border-[#F97316] rounded-full text-xs font-display font-bold uppercase text-[#FDBA74] whitespace-nowrap shadow-xl pointer-events-none">
          MARS DIORAMA • SE CORNER
        </div>
      </Html>
    </group>
  );
}
