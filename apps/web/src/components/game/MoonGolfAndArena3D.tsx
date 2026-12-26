"use client";

import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import type * as THREE from "three";

export const GOLF_CLUB_POS: [number, number, number] = [205, 0, -85];
export const HOVER_ARENA_POS: [number, number, number] = [-215, 0, 75];
export const OBSERVATORY_POS: [number, number, number] = [0, 0, 415];

/**
 * Animated low-G wildlife roaming inside the bioluminescent Moon Forest.
 * Pure lightweight procedural meshes — zero extra GLB downloads, zero castShadow, 60 FPS on mobile.
 */
function ForestAnimals3DInner({ isCompact = false }: { isCompact?: boolean }) {
  const deerRefs = useRef<Array<THREE.Group | null>>([]);
  const foxRefs = useRef<Array<THREE.Group | null>>([]);
  const rabbitRefs = useRef<Array<THREE.Group | null>>([]);
  const owlRefs = useRef<Array<THREE.Group | null>>([]);
  const butterflyRef = useRef<THREE.Group>(null);

  const deerCount = isCompact ? 2 : 3;
  const rabbitCount = isCompact ? 2 : 4;
  const owlCount = isCompact ? 2 : 3;

  const butterflies = useMemo(
    () =>
      Array.from({ length: isCompact ? 6 : 12 }, (_, i) => ({
        r: 4 + (i % 5) * 2.6,
        y: 2.2 + (i % 3) * 1.4,
        speed: 0.45 + (i % 4) * 0.12,
        phase: i * 1.15,
        color: i % 2 === 0 ? "#FDE047" : "#67E8F9",
      })),
    [isCompact]
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    deerRefs.current.forEach((g, i) => {
      if (!g) return;
      const a = t * (0.22 + i * 0.04) + i * 2.1;
      const r = 9.5 + i * 2.6;
      g.position.set(Math.cos(a) * r, 0.14 + Math.abs(Math.sin(t * 2.8 + i)) * 0.25, Math.sin(a) * r);
      g.rotation.y = -a;
    });

    foxRefs.current.forEach((g, i) => {
      if (!g) return;
      const a = -t * (0.38 + i * 0.06) + i * Math.PI;
      g.position.set(Math.sin(a) * 11.5, 0.14 + Math.abs(Math.sin(t * 4.5 + i)) * 0.12, Math.sin(a * 2) * 5.8);
      g.rotation.y = Math.atan2(Math.cos(a) * 11.5, Math.cos(a * 2) * 11.6);
    });

    rabbitRefs.current.forEach((g, i) => {
      if (!g) return;
      const a = t * 0.52 + i * 1.57;
      const r = 5.5 + (i % 2) * 3.2;
      g.position.set(Math.cos(a) * r, 0.14 + Math.abs(Math.sin(t * 5.8 + i * 1.3)) * 0.42, Math.sin(a) * r);
      g.rotation.y = -a;
    });

    owlRefs.current.forEach((g, i) => {
      if (!g) return;
      const a = t * (0.3 + i * 0.05) + i * 2.09;
      const r = 10 + i * 3.0;
      g.position.set(Math.cos(a) * r, 5.2 + Math.sin(t * 2.1 + i) * 0.65, Math.sin(a) * r);
      g.rotation.y = -a;
    });

    if (butterflyRef.current) {
      butterflyRef.current.rotation.y = t * 0.28;
    }
  });

  return (
    <group>
      {/* Bioluminescent Space Deer / Stags */}
      {Array.from({ length: deerCount }).map((_, i) => (
        <group
          key={`deer-${i}`}
          ref={(el) => {
            deerRefs.current[i] = el;
          }}
          scale={1.05}
        >
          {/* Body */}
          <mesh position={[0, 0.92, 0]}>
            <boxGeometry args={[0.52, 0.5, 1.15]} />
            <meshStandardMaterial color="#D9C3A3" roughness={0.7} />
          </mesh>
          {/* Neck + Head */}
          <mesh position={[0, 1.32, 0.5]} rotation={[-0.35, 0, 0]}>
            <boxGeometry args={[0.26, 0.6, 0.28]} />
            <meshStandardMaterial color="#E5D3B8" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.56, 0.68]}>
            <boxGeometry args={[0.26, 0.24, 0.42]} />
            <meshStandardMaterial color="#EFE2CE" roughness={0.65} />
          </mesh>
          {/* Glowing Crystal Antlers */}
          <mesh position={[-0.18, 1.88, 0.6]} rotation={[0.15, 0, 0.42]}>
            <cylinderGeometry args={[0.02, 0.04, 0.58, 6]} />
            <meshStandardMaterial color="#6EE7B7" emissive="#34D399" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0.18, 1.88, 0.6]} rotation={[0.15, 0, -0.42]}>
            <cylinderGeometry args={[0.02, 0.04, 0.58, 6]} />
            <meshStandardMaterial color="#6EE7B7" emissive="#34D399" emissiveIntensity={1.6} />
          </mesh>
          {/* 4 Legs */}
          {[
            [-0.18, 0.36, 0.38],
            [0.18, 0.36, 0.38],
            [-0.18, 0.36, -0.38],
            [0.18, 0.36, -0.38],
          ].map((lp, li) => (
            <mesh key={li} position={lp as [number, number, number]}>
              <cylinderGeometry args={[0.05, 0.04, 0.72, 6]} />
              <meshStandardMaterial color="#A89070" roughness={0.8} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Lunar Foxes */}
      {[0, 1].map((i) => (
        <group
          key={`fox-${i}`}
          ref={(el) => {
            foxRefs.current[i] = el;
          }}
        >
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.36, 0.32, 0.78]} />
            <meshStandardMaterial color="#F97316" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.62, 0.45]}>
            <boxGeometry args={[0.3, 0.24, 0.32]} />
            <meshStandardMaterial color="#FB923C" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.52, -0.58]} rotation={[0.35, 0, 0]}>
            <coneGeometry args={[0.13, 0.52, 6]} />
            <meshStandardMaterial color="#FED7AA" emissive="#FDBA74" emissiveIntensity={0.4} />
          </mesh>
        </group>
      ))}

      {/* Hopping Moon Rabbits */}
      {Array.from({ length: rabbitCount }).map((_, i) => (
        <group
          key={`rabbit-${i}`}
          ref={(el) => {
            rabbitRefs.current[i] = el;
          }}
        >
          <mesh position={[0, 0.26, 0]}>
            <sphereGeometry args={[0.24, 10, 8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.48, 0.14]}>
            <sphereGeometry args={[0.16, 10, 8]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.8} />
          </mesh>
          <mesh position={[-0.07, 0.72, 0.12]}>
            <capsuleGeometry args={[0.035, 0.22, 4, 6]} />
            <meshStandardMaterial color="#FBCFE8" roughness={0.7} />
          </mesh>
          <mesh position={[0.07, 0.72, 0.12]}>
            <capsuleGeometry args={[0.035, 0.22, 4, 6]} />
            <meshStandardMaterial color="#FBCFE8" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Gliding Glow Owls */}
      {Array.from({ length: owlCount }).map((_, i) => (
        <group
          key={`owl-${i}`}
          ref={(el) => {
            owlRefs.current[i] = el;
          }}
        >
          <mesh>
            <sphereGeometry args={[0.26, 10, 8]} />
            <meshStandardMaterial color="#E0E7FF" emissive="#818CF8" emissiveIntensity={0.5} />
          </mesh>
          <mesh position={[-0.55, 0.04, 0]} rotation={[0, 0, 0.12]}>
            <boxGeometry args={[0.9, 0.05, 0.34]} />
            <meshStandardMaterial color="#C7D2FE" roughness={0.55} />
          </mesh>
          <mesh position={[0.55, 0.04, 0]} rotation={[0, 0, -0.12]}>
            <boxGeometry args={[0.9, 0.05, 0.34]} />
            <meshStandardMaterial color="#C7D2FE" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Floating Firefly Butterflies */}
      <group ref={butterflyRef}>
        {butterflies.map((b, i) => (
          <mesh
            key={`bf-${i}`}
            position={[Math.cos(b.phase) * b.r, b.y, Math.sin(b.phase) * b.r]}
          >
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color={b.color} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export const ForestAnimals3D = React.memo(ForestAnimals3DInner);

/**
 * Brand-new Lunar Golf Club & Zero-G Country Club at [205, 0, -85].
 * Emerald 3-hole fairway, sand bunkers, glowing flagsticks, golf carts & clubhouse pavilion.
 */
function LunarGolfClub3DInner() {
  const flagRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 1.4) * 0.08;
    }
  });

  return (
    <group position={GOLF_CLUB_POS}>
      {/* Massive Emerald Golf Course Terrace */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[38, 40, 0.14, 48]} />
        <meshStandardMaterial color="#15803D" roughness={0.86} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.14, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[37.8, 0.22, 8, 64]} />
        <meshStandardMaterial color="#4ADE80" emissive="#22C55E" emissiveIntensity={1.1} />
      </mesh>

      {/* Lighter Fairway Striping Lanes */}
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0.35]}>
        <planeGeometry args={[14, 62]} />
        <meshStandardMaterial color="#22C55E" roughness={0.82} />
      </mesh>
      <mesh position={[12, 0.148, -6]} rotation={[-Math.PI / 2, 0, -0.45]}>
        <planeGeometry args={[11, 46]} />
        <meshStandardMaterial color="#16A34A" roughness={0.82} />
      </mesh>

      {/* 3 Putting Greens + Sand Bunkers + Glowing Pin Flags */}
      {[
        { pos: [-14, 0.15, -18] as [number, number, number], num: "1" },
        { pos: [16, 0.15, -20] as [number, number, number], num: "2" },
        { pos: [10, 0.15, 18] as [number, number, number], num: "3" },
      ].map((hole) => (
        <group key={hole.num} position={hole.pos}>
          {/* Putting green */}
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[6.2, 28]} />
            <meshStandardMaterial color="#4ADE80" roughness={0.78} />
          </mesh>
          {/* White sand bunker */}
          <mesh position={[6.2, -0.005, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[2.8, 20]} />
            <meshStandardMaterial color="#FDE68A" roughness={0.95} />
          </mesh>
          {/* Dark cup */}
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.35, 16]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
          {/* Glowing Flagstick */}
          <mesh position={[0, 2.6, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 5.2, 8]} />
            <meshStandardMaterial color="#FFFFFF" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0.75, 4.7, 0]}>
            <boxGeometry args={[1.5, 0.85, 0.06]} />
            <meshStandardMaterial color="#EF4444" emissive="#DC2626" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}

      {/* Sleek Lunar Golf Clubhouse Pavilion */}
      <group position={[-18, 0.14, 14]} rotation={[0, 0.65, 0]}>
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[13, 4.8, 8.5]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} metalness={0.18} />
        </mesh>
        <mesh position={[0, 5.1, 0]}>
          <boxGeometry args={[14.8, 0.65, 10.2]} />
          <meshStandardMaterial color="#0F172A" metalness={0.6} roughness={0.3} />
        </mesh>
        <mesh position={[0, 5.45, 5.12]}>
          <boxGeometry args={[14.2, 0.2, 0.14]} />
          <meshStandardMaterial color="#FFE71C" emissive="#FFE71C" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0, 2.2, 4.28]}>
          <planeGeometry args={[10.5, 3.2]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#0284C7" emissiveIntensity={0.35} roughness={0.15} />
        </mesh>
      </group>

      {/* Parked Lunar Golf Carts */}
      {[
        [-8, 0.14, 16, 0.3],
        [-3.5, 0.14, 17, 0.15],
      ].map(([cx, cy, cz, ry], i) => (
        <group key={`cart-${i}`} position={[cx, cy, cz]} rotation={[0, ry, 0]}>
          <mesh position={[0, 0.55, 0]}>
            <boxGeometry args={[1.6, 0.7, 2.6]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.85, 0]}>
            <boxGeometry args={[1.55, 0.12, 2.3]} />
            <meshStandardMaterial color="#22C55E" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.9, -0.5]}>
            <boxGeometry args={[1.45, 0.55, 0.9]} />
            <meshStandardMaterial color="#1E293B" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Giant Trophy Sculpture at Clubhouse Tee */}
      <group ref={flagRef} position={[-6, 0.14, 4]}>
        <mesh position={[0, 0.7, 0]}>
          <cylinderGeometry args={[1.2, 1.5, 1.4, 16]} />
          <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.35, 0]}>
          <sphereGeometry args={[0.92, 18, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.42} metalness={0.08} />
        </mesh>
      </group>

      <Html position={[0, 9.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#052E16]/92 border-2 border-[#4ADE80] rounded-full text-xs font-display font-bold uppercase text-[#86EFAC] whitespace-nowrap shadow-xl pointer-events-none">
          LUNAR GOLF CLUB • 3 HOLES
        </div>
      </Html>
    </group>
  );
}

export const LunarGolfClub3D = React.memo(LunarGolfClub3DInner);

/**
 * Brand-new Lunar Hover-Race Stadium Arena at [-215, 0, 75].
 * Colossal 84m banked oval sports arena with glowing floodlight arches & grandstands.
 */
function LunarHoverArena3DInner() {
  return (
    <group position={HOVER_ARENA_POS}>
      {/* Massive Basalt Arena Floor */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[42, 44, 0.14, 48]} />
        <meshStandardMaterial color="#0F172A" metalness={0.45} roughness={0.52} />
      </mesh>
      {/* Glowing Track Lane Rings */}
      {[20, 28, 36].map((r, i) => (
        <mesh key={r} position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[r, 0.24, 8, 64]} />
          <meshStandardMaterial
            color={i === 1 ? "#FFE71C" : "#38BDF8"}
            emissive={i === 1 ? "#F59E0B" : "#0284C7"}
            emissiveIntensity={1.4}
          />
        </mesh>
      ))}
      {/* Center Stadium Podium */}
      <mesh position={[0, 0.7, 0]}>
        <cylinderGeometry args={[6.5, 8.2, 1.4, 24]} />
        <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.32} />
      </mesh>
      {/* 6 Towering Stadium Floodlight Arches */}
      {Array.from({ length: 6 }).map((_, i) => {
        const ang = (i / 6) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(ang) * 39, 0, Math.sin(ang) * 39]} rotation={[0, -ang + Math.PI / 2, 0]}>
            <mesh position={[0, 9, 0]}>
              <boxGeometry args={[1.4, 18, 1.4]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 18.2, 2.2]}>
              <boxGeometry args={[6.2, 1.6, 2.4]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.8} />
            </mesh>
          </group>
        );
      })}
      {/* Stepped Grandstand Seating Ring */}
      <mesh position={[0, 2.2, 0]}>
        <torusGeometry args={[41.5, 2.4, 6, 48, Math.PI * 1.45]} />
        <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.4} />
      </mesh>
      <Html position={[0, 15.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#082F49]/92 border-2 border-[#38BDF8] rounded-full text-xs font-display font-bold uppercase text-[#7DD3FC] whitespace-nowrap shadow-xl pointer-events-none">
          HOVER RACE ARENA • WEST
        </div>
      </Html>
    </group>
  );
}

export const LunarHoverArena3D = React.memo(LunarHoverArena3DInner);

/**
 * Brand-new Deep Space Crystal Observatory at [0, 0, 415].
 * Towering astronomical dome with rotating giant space telescope pointing into deep space.
 */
function CrystalObservatory3DInner() {
  const scopeRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (scopeRef.current) {
      scopeRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.16) * 0.5;
    }
  });

  return (
    <group position={OBSERVATORY_POS}>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[26, 28, 0.16, 44]} />
        <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[25.8, 0.2, 8, 64]} />
        <meshStandardMaterial color="#C084FC" emissive="#9333EA" emissiveIntensity={1.5} />
      </mesh>
      {/* Observatory Tower Base */}
      <mesh position={[0, 7.5, 0]}>
        <cylinderGeometry args={[11.5, 13.5, 15, 28]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.35} metalness={0.3} />
      </mesh>
      {/* Sleek Rotating Dome + Telescope Tube */}
      <group ref={scopeRef} position={[0, 15, 0]}>
        <mesh>
          <sphereGeometry args={[11.6, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.28} />
        </mesh>
        <mesh position={[0, 8.5, 7.5]} rotation={[-0.78, 0, 0]}>
          <cylinderGeometry args={[2.2, 2.8, 18, 16]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.78} roughness={0.22} />
        </mesh>
        <mesh position={[0, 15.0, 13.9]} rotation={[-0.78, 0, 0]}>
          <cylinderGeometry args={[2.3, 2.3, 0.5, 16]} />
          <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.8} />
        </mesh>
      </group>
      <Html position={[0, 32, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#1E1B4B]/92 border-2 border-[#C084FC] rounded-full text-xs font-display font-bold uppercase text-[#E9D5FF] whitespace-nowrap shadow-xl pointer-events-none">
          CRYSTAL OBSERVATORY • FAR SOUTH
        </div>
      </Html>
    </group>
  );
}

export const CrystalObservatory3D = React.memo(CrystalObservatory3DInner);
