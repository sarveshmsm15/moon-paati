"use client";

import React, { Suspense } from "react";
import { Html } from "@react-three/drei";
import { GlbModel } from "./GlbModel";

export const PERSIAN_CITY_POS: [number, number, number] = [420, 0, 185];
export const DOCKSIDE_CITY_POS: [number, number, number] = [-420, 0, -200];
export const CYBER_CITY_POS: [number, number, number] = [-400, 0, 390];
export const JAPANESE_TEMPLE_POS: [number, number, number] = [415, 0, -395];

/**
 * Persian Desert Oasis City (Far SE-E) — sourced from persian-city.zip, Blender 5.3.0 optimized.
 */
function PersianCity3DInner() {
  return (
    <group position={PERSIAN_CITY_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[42, 44.5, 0.14, 48]} />
        <meshStandardMaterial color="#785A3C" roughness={0.9} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[41.8, 0.24, 8, 64]} />
        <meshStandardMaterial color="#F59E0B" emissive="#D97706" emissiveIntensity={1.15} />
      </mesh>
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_persian_city.glb" />
        </Suspense>
      </group>
      <Html position={[0, 19, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#2B1908]/92 border-2 border-[#F59E0B] rounded-full text-xs font-display font-bold uppercase text-[#FCD34D] whitespace-nowrap shadow-xl pointer-events-none">
          PERSIAN OASIS CITY • SE
        </div>
      </Html>
    </group>
  );
}

export const PersianCity3D = React.memo(PersianCity3DInner);

/**
 * Burnout 3 Dockside Harbor City (Far NW-W) — Blender 5.3.0 unified & optimized.
 */
function DocksideCity3DInner() {
  return (
    <group position={DOCKSIDE_CITY_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[44, 46.5, 0.14, 48]} />
        <meshStandardMaterial color="#1E293B" roughness={0.72} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[43.8, 0.24, 8, 64]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0284C7" emissiveIntensity={1.25} />
      </mesh>
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_dockside_city.glb" />
        </Suspense>
      </group>
      <Html position={[0, 21, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#082F49]/92 border-2 border-[#38BDF8] rounded-full text-xs font-display font-bold uppercase text-[#7DD3FC] whitespace-nowrap shadow-xl pointer-events-none">
          DOCKSIDE HARBOR • NW
        </div>
      </Html>
    </group>
  );
}

export const DocksideCity3D = React.memo(DocksideCity3DInner);

/**
 * Neo-Lunar Cyber City (Far SW) — CyberCity_2099_V2 (CC BY 4.0 by Animateria), Blender 5.3.0 optimized.
 */
function CyberCity3DInner() {
  return (
    <group position={CYBER_CITY_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[46, 48.5, 0.14, 48]} />
        <meshStandardMaterial color="#0B1120" roughness={0.55} metalness={0.55} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[45.8, 0.26, 8, 64]} />
        <meshStandardMaterial color="#E879F9" emissive="#A855F7" emissiveIntensity={1.45} />
      </mesh>
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_cyber_city.glb" />
        </Suspense>
      </group>
      <Html position={[0, 28, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#1E1033]/92 border-2 border-[#E879F9] rounded-full text-xs font-display font-bold uppercase text-[#F5D0FE] whitespace-nowrap shadow-xl pointer-events-none">
          CYBER CITY 2099 • FAR SW
        </div>
      </Html>
    </group>
  );
}

export const CyberCity3D = React.memo(CyberCity3DInner);

/**
 * Japanese Pagoda Temple (Far NE) — Japanese Temple (CC BY 4.0 by Jainesh Pathak), Blender 5.3.0 optimized.
 */
function JapaneseTemple3DInner() {
  return (
    <group position={JAPANESE_TEMPLE_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[28, 30.5, 0.14, 44]} />
        <meshStandardMaterial color="#334155" roughness={0.82} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[27.8, 0.22, 8, 60]} />
        <meshStandardMaterial color="#F87171" emissive="#DC2626" emissiveIntensity={1.2} />
      </mesh>
      <group position={[0, 0.14, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_japanese_temple.glb" />
        </Suspense>
      </group>
      <Html position={[0, 22, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#2A0B0B]/92 border-2 border-[#F87171] rounded-full text-xs font-display font-bold uppercase text-[#FECACA] whitespace-nowrap shadow-xl pointer-events-none">
          JAPANESE TEMPLE • FAR NE
        </div>
      </Html>
    </group>
  );
}

export const JapaneseTemple3D = React.memo(JapaneseTemple3DInner);

/**
 * Paati Express Delivery Bay & Drop-off Bots (CC BY 4.0 Sketchfab GLBs):
 * - sf_delivery_scooter.glb (ramdom_sp / Neakster)
 * - sf_delivery_bot.glb (Glowbox 3D)
 * - sf_delivery_drone.glb (Count Infinity)
 */
function DeliveryBay3DInner() {
  return (
    <group>
      {/* Paati's Kitchen Express Delivery Bay (right-front of kitchen, clear of stove/front door) */}
      <group position={[9.2, 0.04, -1.8]}>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.7, 3.05, 32]} />
          <meshBasicMaterial color="#F59E0B" transparent opacity={0.85} side={2} />
        </mesh>
        <group position={[-0.95, 0, 0.35]} rotation={[0, 0.45, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_delivery_scooter.glb" />
          </Suspense>
        </group>
        <group position={[1.05, 0, 0.55]} rotation={[0, -0.35, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_delivery_bot.glb" />
          </Suspense>
        </group>
        <group position={[0.1, 2.35, -0.6]} rotation={[0, -0.25, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_delivery_drone.glb" />
          </Suspense>
        </group>
        <Html position={[0, 3.85, 0]} center zIndexRange={[10, 0]}>
          <div className="px-2.5 py-0.5 bg-[#291706]/92 border border-[#F59E0B] rounded-full text-[9px] font-display font-bold uppercase text-[#FCD34D] whitespace-nowrap pointer-events-none">
            PAATI EXPRESS • DELIVERY BAY
          </div>
        </Html>
      </group>
    </group>
  );
}

export const DeliveryBay3D = React.memo(DeliveryBay3DInner);

function CityDeliveryPartnerInner({
  position,
  label,
}: {
  position: [number, number, number];
  label: string;
}) {
  return (
    <group position={position}>
      <group position={[-1.1, 0, 0]} rotation={[0, 0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_delivery_bot.glb" />
        </Suspense>
      </group>
      <group position={[1.2, 2.2, 0]} rotation={[0, -0.4, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_delivery_drone.glb" />
        </Suspense>
      </group>
      <Html position={[0, 3.3, 0]} center zIndexRange={[10, 0]}>
        <div className="px-2 py-0.5 bg-[#0B1221]/90 border border-[#F59E0B] rounded-full text-[9px] font-display font-bold uppercase text-[#FDE68A] whitespace-nowrap pointer-events-none">
          {label}
        </div>
      </Html>
    </group>
  );
}

export const CityDeliveryPartner = React.memo(CityDeliveryPartnerInner);
