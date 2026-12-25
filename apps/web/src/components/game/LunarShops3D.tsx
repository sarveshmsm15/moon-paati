"use client";

import React, { Suspense, useEffect, useState } from "react";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { Ingredient3DModel } from "./Ingredient3DModel";
import { GlbModel } from "./GlbModel";

export interface ShopConfig {
  id: string;
  name: string;
  subtitle: string;
  image?: string;
  accent: string;
  position: [number, number, number];
  rotationY: number;
  items: string[];
}

export const LUNAR_SHOPS: ShopConfig[] = [
  {
    id: "moonbrew",
    name: "MoonBrew",
    subtitle: "Lunar Filter Coffee & Chai",
    image: "/images/shops/moonbrew.jpg",
    accent: "#F59E0B",
    position: [-68, 0, -64],
    rotationY: Math.PI * 0.25,
    items: ["roasted_moon_beans", "starlight_rice", "cooking_oil"],
  },
  {
    id: "orbittech",
    name: "OrbitTech",
    subtitle: "Suit Upgrades & Stun Cells",
    image: "/images/shops/orbittech.jpg",
    accent: "#38BDF8",
    position: [68, 0, -64],
    rotationY: -Math.PI * 0.25,
    items: ["cooking_oil", "cosmic_pepper", "health_kit"],
  },
  {
    id: "lunarpharma",
    name: "LunarPharma",
    subtitle: "Space Medkits & Herbal Leaves",
    image: "/images/shops/lunarpharma.jpg",
    accent: "#1DE29B",
    position: [-68, 0, 64],
    rotationY: Math.PI * 0.75,
    items: ["health_kit", "moon_curry_leaves", "green_chili"],
  },
  {
    id: "lunarmart",
    name: "LunarMart",
    subtitle: "Fresh Pantry & Crater Produce",
    image: "/images/shops/lunarmart.jpg",
    accent: "#FFD400",
    position: [68, 0, 64],
    rotationY: -Math.PI * 0.75,
    items: ["starlight_rice", "crater_tomato", "crater_onion", "green_chili"],
  },
  {
    id: "spicebazaar",
    name: "SpiceBazaar",
    subtitle: "South-Pole Masala & Herbs",
    accent: "#F97316",
    position: [-92, 0, 8],
    rotationY: Math.PI * 0.5,
    items: ["moon_curry_leaves", "cosmic_pepper", "green_chili", "cooking_oil"],
  },
  {
    id: "craterorchard",
    name: "CraterOrchard",
    subtitle: "Hydroponic Fruits & Veggies",
    accent: "#22C55E",
    position: [92, 0, 8],
    rotationY: -Math.PI * 0.5,
    items: ["crater_tomato", "crater_onion", "roasted_moon_beans", "starlight_rice"],
  },
];

const STORE_GLB_MAP: Record<string, string> = {
  moonbrew: "store_moonbrew.glb",
  orbittech: "store_orbittech.glb",
  lunarpharma: "store_lunarpharma.glb",
  lunarmart: "store_lunarmart.glb",
};

function ShopKiosk({ shop }: { shop: ShopConfig }) {
  const glbFile = STORE_GLB_MAP[shop.id];
  const [tex, setTex] = useState<THREE.Texture | null>(null);

  useEffect(() => {
    if (!shop.image || glbFile) return;
    const loader = new THREE.TextureLoader();
    loader.load(getAssetPath(shop.image), (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      setTex(t);
    });
  }, [shop.image, glbFile]);

  if (glbFile) {
    return (
      <group position={shop.position} rotation={[0, shop.rotationY, 0]}>
        <Suspense fallback={null}>
          <GlbModel file={glbFile} />
        </Suspense>
        <pointLight position={[0, 2.8, 2.2]} intensity={2.2} distance={11} color={shop.accent} />
        <Html position={[0, 4.35, 0]} center distanceFactor={14}>
          <div
            className="px-2.5 py-0.5 bg-[#000015]/88 border rounded text-[10px] font-display font-bold uppercase whitespace-nowrap pointer-events-none"
            style={{ borderColor: shop.accent, color: shop.accent }}
          >
            {shop.name}
          </div>
        </Html>
      </group>
    );
  }

  return (
    <group position={shop.position} rotation={[0, shop.rotationY, 0]}>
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

      {/* Backlit Cropped Shop Front Display or 3D Holographic Shelf Display */}
      {shop.image ? (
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
      ) : (
        <group position={[0, 1.1, 0.95]}>
          <mesh position={[0, 0.85, 0]}>
            <planeGeometry args={[4.0, 2.4]} />
            <meshStandardMaterial color="#0F172A" emissive={shop.accent} emissiveIntensity={0.18} roughness={0.4} />
          </mesh>
          {shop.items.slice(0, 3).map((itemId, idx) => (
            <group key={itemId} position={[(idx - 1) * 1.15, 0.15, 0.35]} scale={0.95}>
              <Ingredient3DModel itemId={itemId} position={[0, 0, 0]} />
            </group>
          ))}
        </group>
      )}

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
