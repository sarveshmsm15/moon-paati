"use client";

import React, { Suspense, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";
import { GlbModel } from "./GlbModel";
import { AstronautAvatar } from "./AstronautAvatar";

export const VIP_CITY_POS: [number, number, number] = [88, 0, -172];
export const MALLY_MARKET_WORLD_POS: [number, number, number] = [88 - 20, 0, -172 + 14]; // [68, 0, -158]

export const SUPERMARKET_ITEMS = [
  { id: "butter", icon: "🧈", name: "Lunar Cream Butter", desc: "Rich golden cooking butter", price: 15, hp: 18 },
  { id: "ghee", icon: "🫙", name: "Paati Pure Ghee", desc: "Aromatic clarified butter", price: 22, hp: 25 },
  { id: "milk", icon: "🥛", name: "Starlight Fresh Milk", desc: "Chilled calcium boost", price: 12, hp: 20 },
  { id: "paneer", icon: "🧀", name: "Malai Paneer Block", desc: "Fresh soft cottage cheese", price: 20, hp: 26 },
  { id: "bread", icon: "🍞", name: "Artisan Space Loaf", desc: "Warm toasted brioche", price: 10, hp: 15 },
  { id: "mango", icon: "🥭", name: "Sweet Lunar Mango", desc: "Juicy tropical vitamin hit", price: 14, hp: 22 },
  { id: "apple", icon: "🍎", name: "Crisp Crater Apple", desc: "Fresh orchard crunch", price: 10, hp: 16 },
  { id: "banana", icon: "🍌", name: "Orbit Energy Banana", desc: "Quick stamina recovery", price: 8, hp: 14 },
  { id: "starlight_rice", icon: "🌾", name: "Starlight Rice Pack", desc: "Essential dosa batter rice", price: 16, hp: 12 },
  { id: "crater_onion", icon: "🧅", name: "Fresh Crater Onion", desc: "Crisp pink curry onions", price: 10, hp: 10 },
  { id: "crater_tomato", icon: "🍅", name: "Juicy Farm Tomato", desc: "Vine-ripened tangy tomatoes", price: 10, hp: 10 },
  { id: "health_kit", icon: "🩹", name: "Space Medkit Pro", desc: "Full emergency HP patch", price: 30, hp: 60 },
];

/**
 * Grand VIP Moon City sector at [88, 0, -172] — Classic Manor, Mutant Club,
 * Clubhouse Room, Floating Restaurant, Mally Market Supermarket, VIP Runway Jet,
 * luxury cars, and oxygen-suited VIP astronauts (outside breathable O2 City!).
 */
const VIP_VIKRAM_SUIT = { suitColor: "#F8FAFC", visorTint: "#F59E0B", accentColor: "#D4AF37", badge: "VIP" };
const VIP_DIVYA_SUIT = { suitColor: "#F1F5F9", visorTint: "#EC4899", accentColor: "#C084FC", badge: "VIP" };

function VipMoonCity3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const floatRestRef = useRef<THREE.Group>(null);
  const jetRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (floatRestRef.current) {
      floatRestRef.current.position.y = 3.8 + Math.sin(t * 0.9) * 0.35;
      floatRestRef.current.rotation.y = Math.sin(t * 0.2) * 0.08 - 0.55;
    }
    if (jetRef.current) {
      jetRef.current.position.y = 1.65 + Math.sin(t * 1.4) * 0.22;
    }
  });

  return (
    <group position={VIP_CITY_POS}>
      <pointLight position={[0, 12, 0]} intensity={3.0} distance={48} color="#FDE68A" />
      {!isCompact && (
        <pointLight position={[22, 8, -16]} intensity={2.2} distance={28} color="#C084FC" />
      )}

      {/* Grand VIP Basalt Boulevard Terrace & Champagne-Gold Trim */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[38, 40, 0.14, 48]} />
        <meshStandardMaterial color="#1A1F2B" metalness={0.35} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[37.8, 0.16, 10, 72]} />
        <meshStandardMaterial color="#D4AF37" emissive="#9A722A" emissiveIntensity={0.85} metalness={0.65} />
      </mesh>

      {/* Central Gold Avenue Crosswalk */}
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5.5, 68]} />
        <meshStandardMaterial color="#0F172A" roughness={0.8} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[68, 5.5]} />
        <meshStandardMaterial color="#0F172A" roughness={0.8} metalness={0.18} />
      </mesh>

      {/* 1. Classic Manor Grand Estate */}
      <group position={[-20, 0.14, -18]} rotation={[0, 0.55, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="user_classic_manor.glb" />
        </Suspense>
        <Html position={[0, 9.5, 0]} center distanceFactor={22}>
          <div className="px-2.5 py-0.5 bg-[#1B1308]/92 border border-[#D4AF37] rounded-full text-[9px] font-display font-bold uppercase text-[#FDE68A] whitespace-nowrap pointer-events-none">
            CLASSIC MANOR
          </div>
        </Html>
      </group>

      {/* 2. Mutant Club Neon Lounge */}
      <group position={[21, 0.14, -17]} rotation={[0, -0.65, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="user_mutant_club.glb" />
        </Suspense>
        <Html position={[0, 8.2, 0]} center distanceFactor={22}>
          <div className="px-2.5 py-0.5 bg-[#1A0726]/92 border border-[#C084FC] rounded-full text-[9px] font-display font-bold uppercase text-[#E9D5FF] whitespace-nowrap pointer-events-none">
            MUTANT CLUB
          </div>
        </Html>
      </group>

      {/* 3. Clubhouse Room Pavilion */}
      <group position={[0, 0.14, -24]} rotation={[0, 0, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="user_clubhouse.glb" />
        </Suspense>
        <Html position={[0, 7.2, 0]} center distanceFactor={20}>
          <div className="px-2.5 py-0.5 bg-[#0C1929]/92 border border-[#38BDF8] rounded-full text-[9px] font-display font-bold uppercase text-[#7DD3FC] whitespace-nowrap pointer-events-none">
            CLUBHOUSE LOUNGE
          </div>
        </Html>
      </group>

      {/* 4. Floating Restaurant (Anti-Gravity Hovering Dining Deck!) */}
      <group ref={floatRestRef} position={[19, 3.8, 15]}>
        <Suspense fallback={null}>
          <GlbModel file="user_floating_restaurant.glb" />
        </Suspense>
        <mesh position={[0, -0.25, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[6.2, 0.14, 10, 48]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={1.6} />
        </mesh>
        <Html position={[0, 7.5, 0]} center distanceFactor={22}>
          <div className="px-2.5 py-0.5 bg-[#041C29]/92 border border-[#38BDF8] rounded-full text-[9px] font-display font-bold uppercase text-[#BAE6FD] whitespace-nowrap pointer-events-none">
            FLOATING RESTAURANT
          </div>
        </Html>
      </group>

      {/* 5. Mally Market Supermarket (Spend Alien Coins for Butter, Ghee, Fruits & Supplies!) */}
      <group position={[-20, 0.14, 14]} rotation={[0, 0.78, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="user_mally_market.glb" />
        </Suspense>
        <mesh position={[0, 0.04, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[8.5, 0.12, 8, 48]} />
          <meshStandardMaterial color="#22C55E" emissive="#16A34A" emissiveIntensity={1.2} />
        </mesh>
        <Html position={[0, 8.2, 0]} center distanceFactor={22}>
          <div className="px-3 py-0.5 bg-[#052E16]/94 border-2 border-[#22C55E] rounded-full text-[10px] font-display font-bold uppercase text-[#86EFAC] whitespace-nowrap pointer-events-none">
            🛒 MALLY SUPERMARKET
          </div>
        </Html>
      </group>

      {/* 6. Grand Auditorium Theater (from Google Drive USDZ) */}
      <group position={[0, 0.14, 24]} rotation={[0, Math.PI, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="user_vip_extra.glb" />
        </Suspense>
        <Html position={[0, 8.2, 0]} center distanceFactor={22}>
          <div className="px-2.5 py-0.5 bg-[#1F0A14]/92 border border-[#F472B6] rounded-full text-[9px] font-display font-bold uppercase text-[#FBCFE8] whitespace-nowrap pointer-events-none">
            GRAND AUDITORIUM
          </div>
        </Html>
      </group>

      {/* Fresh Fruit & Vegetable Crates outside Mally Supermarket */}
      <group position={[-12.5, 0.14, 17]} rotation={[0, 0.4, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_pear_crate.glb" />
        </Suspense>
      </group>
      <group position={[-10.8, 0.14, 15.8]} rotation={[0, -0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_fruit_mango.glb" />
        </Suspense>
      </group>

      {/* VIP Aeroplane / Space Jet Runway */}
      <group position={[31, 0.14, 0]}>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[10, 22]} />
          <meshStandardMaterial color="#0F172A" roughness={0.7} />
        </mesh>
        <group ref={jetRef} position={[0, 1.65, 0]} rotation={[0, 0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_vip_aeroplane.glb" />
          </Suspense>
        </group>
      </group>

      {/* Luxury Parked Cars along the Gold Avenue */}
      <group position={[-6.5, 0.14, 6]} rotation={[0, 0.15, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_smartcar.glb" />
        </Suspense>
      </group>
      <group position={[6.5, 0.14, -5]} rotation={[0, Math.PI - 0.15, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="lunar_car.glb" />
        </Suspense>
      </group>
      <group position={[-6.5, 0.14, -8]} rotation={[0, 0.8, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="lunar_bike.glb" />
        </Suspense>
      </group>

      {/* VIP Residents — ALL wearing full Oxygen EVA Suits (only O2 City has breathable air!) */}
      <AstronautAvatar
        position={[-10, 0.14, 10]}
        rotationY={0.7}
        animation="idle"
        customization={VIP_VIKRAM_SUIT}
        label="VIP • VIKRAM (O2 SUIT)"
        isFloating
      />
      {!isCompact && (
        <AstronautAvatar
          position={[9, 0.14, -9]}
          rotationY={-1.1}
          animation="idle"
          customization={VIP_DIVYA_SUIT}
          label="VIP • DIVYA (O2 SUIT)"
          isFloating
        />
      )}

      {/* Futuristic Boulevard Street Lamps */}
      {[
        [-8, 0, 18, 0],
        [8, 0, 18, Math.PI],
        [-8, 0, -14, 0],
        [8, 0, -14, Math.PI],
      ].map(([x, y, z, ry], i) => (
        <group key={`vlamp-${i}`} position={[x, y + 0.14, z]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_scifi_lamp.glb" />
          </Suspense>
        </group>
      ))}

      <Html position={[0, 14.5, 0]} center distanceFactor={28}>
        <div className="px-4 py-1 bg-[#1A1306]/95 border-2 border-[#D4AF37] rounded-full text-xs font-display font-bold uppercase tracking-widest text-[#FDE68A] shadow-2xl whitespace-nowrap pointer-events-none">
          👑 VIP MOON CITY • MANOR, CLUB &amp; MARKET
        </div>
      </Html>
    </group>
  );
}

export const VipMoonCity3D = React.memo(VipMoonCity3DInner);
