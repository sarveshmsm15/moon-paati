"use client";

import React, { useEffect, useState } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

interface ShopConfig {
  id: string;
  name: string;
  subtitle: string;
  image: string;
  accent: string;
  position: [number, number, number];
}

export const LUNAR_SHOPS: ShopConfig[] = [
  {
    id: "moonbrew",
    name: "MoonBrew",
    subtitle: "Lunar Filter Coffee & Chai",
    image: "/images/shops/moonbrew.jpg",
    accent: "#F59E0B",
    position: [-12, 0, -14.5],
  },
  {
    id: "orbittech",
    name: "OrbitTech",
    subtitle: "Suit Upgrades & Stun Cells",
    image: "/images/shops/orbittech.jpg",
    accent: "#38BDF8",
    position: [-4.5, 0, -14.5],
  },
  {
    id: "lunarpharma",
    name: "LunarPharma",
    subtitle: "Space Medkits & Boosters",
    image: "/images/shops/lunarpharma.jpg",
    accent: "#1DE29B",
    position: [4.5, 0, -14.5],
  },
  {
    id: "lunarmart",
    name: "LunarMart",
    subtitle: "Fresh Pantry & Spices",
    image: "/images/shops/lunarmart.jpg",
    accent: "#FFD400",
    position: [12, 0, -14.5],
  },
];

function ShopKiosk({ shop }: { shop: ShopConfig }) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath(shop.image), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
    });
  }, [shop.image]);

  return (
    <group position={shop.position}>
      {/* Illuminated Base Deck */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[5.4, 0.12, 3.8]} />
        <meshStandardMaterial color="#334155" metalness={0.55} roughness={0.4} />
      </mesh>

      {/* Main Metallic Titanium Kiosk Shell */}
      <mesh position={[0, 1.8, -0.3]} castShadow receiveShadow>
        <boxGeometry args={[4.6, 3.4, 2.5]} />
        <meshStandardMaterial color="#1E293B" metalness={0.65} roughness={0.32} />
      </mesh>

      {/* Glowing Neon Canopy Trim */}
      <mesh position={[0, 3.55, 0.05]} castShadow>
        <boxGeometry args={[4.9, 0.28, 3.0]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.25} />
      </mesh>
      <mesh position={[0, 3.42, 1.56]}>
        <boxGeometry args={[4.85, 0.09, 0.06]} />
        <meshStandardMaterial color={shop.accent} emissive={shop.accent} emissiveIntensity={1.6} />
      </mesh>

      {/* Backlit Cropped Shop Front Display */}
      <mesh position={[0, 1.85, 0.96]}>
        <planeGeometry args={[4.1, 2.8]} />
        <meshStandardMaterial
          key={tex ? `${shop.id}-tex` : `${shop.id}-raw`}
          map={tex}
          color={tex ? "#FFFFFF" : "#334155"}
          emissive="#111827"
          emissiveIntensity={0.25}
          roughness={0.35}
        />
      </mesh>

      {/* Front Counter */}
      <mesh position={[0, 0.52, 1.25]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 0.95, 0.7]} />
        <meshStandardMaterial color="#64748B" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.52, 1.62]}>
        <boxGeometry args={[4.2, 0.06, 0.04]} />
        <meshStandardMaterial color={shop.accent} emissive={shop.accent} emissiveIntensity={1.4} />
      </mesh>

      {/* Warm Kiosk Interior Light */}
      <pointLight position={[0, 2.8, 1.8]} intensity={1.8} distance={9} color={shop.accent} />

      <Html position={[0, 4.1, 0]} center distanceFactor={13}>
        <div
          className="px-2.5 py-0.5 bg-[#000015]/85 border rounded text-[10px] font-display font-bold uppercase whitespace-nowrap pointer-events-none"
          style={{ borderColor: shop.accent, color: shop.accent }}
        >
          {shop.name}
        </div>
      </Html>
    </group>
  );
}

export function LunarShops3D() {
  return (
    <group>
      {LUNAR_SHOPS.map((shop) => (
        <ShopKiosk key={shop.id} shop={shop} />
      ))}
    </group>
  );
}
