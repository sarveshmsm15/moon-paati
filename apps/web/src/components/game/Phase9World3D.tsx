"use client";

import React, { Suspense, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

export const SPORTS_COMPLEX_POS: [number, number, number] = [270, 0, 85];
export const WATER_PARK_POS: [number, number, number] = [-275, 0, -90];
export const MUSIC_STUDIO_POS: [number, number, number] = [105, 0, 260];

/**
 * Lunar Sports Complex at [270, 0, 85]:
 * Zero-G Basketball Court, Lunar Football Pitch & animated bouncing Moon ball.
 */
function LunarSportsComplex3DInner() {
  const ballRef = useRef<THREE.Mesh>(null);
  const footBallRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ballRef.current) {
      ballRef.current.position.set(
        -10 + Math.sin(t * 1.4) * 5.2,
        1.2 + Math.abs(Math.sin(t * 3.1)) * 3.4,
        -2 + Math.cos(t * 1.1) * 3.2
      );
    }
    if (footBallRef.current) {
      footBallRef.current.position.set(
        11 + Math.sin(t * 1.9) * 6.5,
        0.75 + Math.abs(Math.sin(t * 2.4)) * 1.2,
        2 + Math.cos(t * 1.3) * 4.0
      );
    }
  });

  return (
    <group position={SPORTS_COMPLEX_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[32, 34, 0.14, 48]} />
        <meshStandardMaterial color="#0F172A" roughness={0.6} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[31.8, 0.25, 8, 60]} />
        <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={1.45} />
      </mesh>

      {/* Zero-G Basketball Court (West half) */}
      <group position={[-10, 0.15, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[14, 22]} />
          <meshStandardMaterial color="#C2410C" roughness={0.7} />
        </mesh>
        {/* Real Sketchfab CC-BY 4.0 Basketball Hoops (sf_basketball_hoop.glb) */}
        {[-10, 10].map((hz) => (
          <group key={hz} position={[0, 0, hz]} rotation={[0, hz > 0 ? Math.PI : 0, 0]}>
            <Suspense fallback={null}>
              <GlbModel
                file="sf_basketball_hoop.glb"
                scale={1.0}
                fallback={
                  <mesh position={[0, 2.8, 0]}>
                    <cylinderGeometry args={[0.16, 0.2, 5.6, 8]} />
                    <meshStandardMaterial color="#CBD5E1" metalness={0.7} roughness={0.3} />
                  </mesh>
                }
              />
            </Suspense>
          </group>
        ))}
      </group>
      <mesh ref={ballRef}>
        <sphereGeometry args={[0.55, 14, 12]} />
        <meshStandardMaterial color="#F97316" emissive="#EA580C" emissiveIntensity={0.6} roughness={0.45} />
      </mesh>

      {/* Lunar Football Pitch (East half) */}
      <group position={[11, 0.15, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[16, 26]} />
          <meshStandardMaterial color="#15803D" roughness={0.82} />
        </mesh>
        {/* Real Sketchfab CC-BY 4.0 Soccer Goals (sf_soccer_goal.glb) */}
        {[-12.2, 12.2].map((gz) => (
          <group key={gz} position={[0, 0, gz]} rotation={[0, gz > 0 ? Math.PI : 0, 0]}>
            <Suspense fallback={null}>
              <GlbModel
                file="sf_soccer_goal.glb"
                scale={1.0}
                fallback={
                  <mesh position={[0, 1.8, 0]}>
                    <boxGeometry args={[6.6, 3.6, 0.25]} />
                    <meshStandardMaterial color="#FFFFFF" />
                  </mesh>
                }
              />
            </Suspense>
          </group>
        ))}
      </group>
      <mesh ref={footBallRef}>
        <sphereGeometry args={[0.5, 14, 12]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>

      <Html position={[0, 10.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#431407]/90 border-2 border-[#FB923C] rounded-full text-xs font-display font-bold uppercase text-[#FED7AA] whitespace-nowrap shadow-xl pointer-events-none">
          LUNAR SPORTS COMPLEX • E
        </div>
      </Html>
    </group>
  );
}

export const LunarSportsComplex3D = React.memo(LunarSportsComplex3DInner);

/**
 * Lunar Water Park at [-275, 0, -90]:
 * Glowing turquoise swim pool, spiral water slides, diving tower & floating hydro rings.
 */
function LunarWaterPark3DInner() {
  const rippleRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (rippleRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 1.8) * 0.08;
      rippleRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={WATER_PARK_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[28, 30, 0.14, 44]} />
        <meshStandardMaterial color="#0C4A6E" roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[27.8, 0.25, 8, 56]} />
        <meshStandardMaterial color="#22D3EE" emissive="#06B6D4" emissiveIntensity={1.55} />
      </mesh>

      {/* Main Glowing Turquoise Swim Pool */}
      <mesh position={[0, 0.18, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[15.5, 40]} />
        <meshStandardMaterial color="#06B6D4" emissive="#0891B2" emissiveIntensity={0.65} transparent opacity={0.82} roughness={0.12} metalness={0.25} />
      </mesh>
      <mesh ref={rippleRef} position={[0, 0.21, 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[8.5, 9.2, 36]} />
        <meshBasicMaterial color="#E0F2FE" transparent opacity={0.55} />
      </mesh>

      {/* Twin Neon Water Slide Tower & Chutes */}
      <group position={[-10, 0.14, -13]}>
        <mesh position={[0, 6.5, 0]}>
          <cylinderGeometry args={[2.2, 2.8, 13, 12]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
        </mesh>
        <mesh position={[5.5, 5.2, 6]} rotation={[0.55, 0.35, -0.35]}>
          <cylinderGeometry args={[1.0, 1.0, 15.5, 14, 1, true]} />
          <meshStandardMaterial color="#F472B6" emissive="#DB2777" emissiveIntensity={0.9} side={2} />
        </mesh>
        <mesh position={[8.2, 4.4, 3.5]} rotation={[0.48, -0.25, -0.5]}>
          <cylinderGeometry args={[1.0, 1.0, 14.5, 14, 1, true]} />
          <meshStandardMaterial color="#FACC15" emissive="#CA8A04" emissiveIntensity={0.85} side={2} />
        </mesh>
      </group>

      {/* Floating Pool Inflatable Floats (sf_pool_float.glb) */}
      {[
        [-5, 0.22, 6, 0.4],
        [6, 0.22, 4, -0.9],
        [1, 0.22, -5, 1.2],
      ].map(([x, y, z, ry], i) => (
        <group key={i} position={[x, y, z]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_pool_float.glb" scale={1.45} />
          </Suspense>
        </group>
      ))}

      {/* Tropical Coconut Palm Trees framing the Water Park (sf_palm_tree.glb) */}
      {[
        [-19, 0.14, 14, 0.3],
        [19, 0.14, 12, 1.8],
        [18, 0.14, -14, -0.8],
        [-20, 0.14, -8, 2.4],
      ].map(([px, py, pz, ry], i) => (
        <group key={i} position={[px, py, pz]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_palm_tree.glb" scale={1.1} />
          </Suspense>
        </group>
      ))}

      <Html position={[0, 16, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#083344]/90 border-2 border-[#22D3EE] rounded-full text-xs font-display font-bold uppercase text-[#A5F3FC] whitespace-nowrap shadow-xl pointer-events-none">
          LUNAR WATER PARK • WEST
        </div>
      </Html>
    </group>
  );
}

export const LunarWaterPark3D = React.memo(LunarWaterPark3DInner);

/**
 * Music & Creative Studio Stage at [105, 0, 260]:
 * Pulsing neon equalizer arches, DJ booth & live stage glow.
 */
function MusicStudio3DInner() {
  const eqRef = useRef<THREE.Group>(null);
  const bars = useMemo(() => [-4, -2, 0, 2, 4], []);
  useFrame(({ clock }) => {
    if (!eqRef.current) return;
    const t = clock.getElapsedTime();
    eqRef.current.children.forEach((child, i) => {
      const s = 0.5 + Math.abs(Math.sin(t * 4.2 + i * 0.9)) * 1.45;
      child.scale.set(1, s, 1);
    });
  });

  return (
    <group position={MUSIC_STUDIO_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[20, 21.5, 0.14, 40]} />
        <meshStandardMaterial color="#1E1033" roughness={0.6} metalness={0.38} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[19.8, 0.24, 8, 56]} />
        <meshStandardMaterial color="#A855F7" emissive="#9333EA" emissiveIntensity={1.65} />
      </mesh>

      {/* DJ Stage Deck + Real Sketchfab CC-BY 4.0 DJ Controller Console (sf_dj_booth.glb) */}
      <mesh position={[0, 0.75, -5]}>
        <boxGeometry args={[12, 1.4, 6.5]} />
        <meshStandardMaterial color="#0F172A" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.75, -4.5]}>
        <boxGeometry args={[4.4, 0.65, 1.5]} />
        <meshStandardMaterial color="#1E1B4B" metalness={0.7} roughness={0.28} />
      </mesh>
      <group position={[0, 2.08, -4.5]}>
        <Suspense fallback={null}>
          <GlbModel
            file="sf_dj_booth.glb"
            scale={0.55}
            fallback={
              <mesh position={[0, 0.25, 0]}>
                <boxGeometry args={[3.4, 0.35, 1.4]} />
                <meshStandardMaterial color="#F472B6" emissive="#DB2777" emissiveIntensity={1.1} />
              </mesh>
            }
          />
        </Suspense>
      </group>

      {/* Pulsing Equalizer Pillars */}
      <group ref={eqRef} position={[0, 3.2, -7.8]}>
        {bars.map((bx, i) => (
          <mesh key={bx} position={[bx, 0, 0]}>
            <boxGeometry args={[1.1, 3.6, 0.8]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#38BDF8" : "#FACC15"}
              emissive={i % 2 === 0 ? "#0284C7" : "#CA8A04"}
              emissiveIntensity={1.6}
            />
          </mesh>
        ))}
      </group>

      <Html position={[0, 10.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#2E1065]/95 border-2 border-[#C084FC] rounded-full text-xs font-display font-bold uppercase text-[#F3E8FF] whitespace-nowrap shadow-xl pointer-events-none">
          MUSIC &amp; CREATIVE STUDIO • S
        </div>
      </Html>
    </group>
  );
}

export const MusicStudio3D = React.memo(MusicStudio3DInner);
