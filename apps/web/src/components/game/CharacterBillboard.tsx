"use client";

import React, { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Billboard, Html } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

interface CharacterBillboardProps {
  image: string;
  label: string;
  borderColor: string;
  textColor: string;
  position: [number, number, number];
  height?: number;
  width?: number;
}

export function CharacterBillboard({
  image,
  label,
  borderColor,
  textColor,
  position,
  height = 2.45,
  width = 1.25,
}: CharacterBillboardProps) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const bobRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath(image), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      setTex(t);
    });
  }, [image]);

  useFrame(({ clock }) => {
    if (bobRef.current) {
      bobRef.current.position.y = Math.sin(clock.getElapsedTime() * 1.9 + position[0]) * 0.04;
    }
  });

  return (
    <group position={position}>
      {/* Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <circleGeometry args={[0.52, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.42} />
      </mesh>

      <Html position={[0, height + 0.35, 0]} center distanceFactor={11}>
        <div
          className="px-2 py-0.5 bg-[#000015]/88 border rounded text-[9px] font-orbitron font-bold uppercase whitespace-nowrap shadow-lg pointer-events-none"
          style={{ borderColor, color: textColor }}
        >
          {label}
        </div>
      </Html>

      <group ref={bobRef}>
        <Billboard follow lockX={false} lockY={false} lockZ={false}>
          <mesh position={[0, height / 2, 0]}>
            <planeGeometry args={[width, height]} />
            <meshBasicMaterial
              key={tex ? `${image}-loaded` : `${image}-raw`}
              map={tex}
              transparent
              alphaTest={0.08}
              opacity={tex ? 1 : 0}
              side={THREE.DoubleSide}
            />
          </mesh>
        </Billboard>
      </group>
    </group>
  );
}
