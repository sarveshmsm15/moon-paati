"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Phase13ZIbl } from "@/components/graphics/Phase13ZIbl";
import { Phase13ZThrusterPlume } from "@/components/graphics/Phase13ZEnvironment";
import { createHologramMaterial } from "@/components/graphics/phase13zShaders";
import { getBrushedMetalPbrSet } from "@/components/graphics/phase13zTextures";

function ProgressiveSpacecraftModel({ completedStages }: { completedStages: number[] }) {
  const groupRef = useRef<THREE.Group>(null);
  const armBaseRef = useRef<THREE.Group>(null);
  const armUpperRef = useRef<THREE.Group>(null);
  const weldGlowRef = useRef<THREE.Mesh>(null);
  const weldLightRef = useRef<THREE.PointLight>(null);
  const has = (s: number) => completedStages.includes(s);
  const isComplete = completedStages.length >= 7;
  const activeWelding = completedStages.length > 0 && !isComplete;
  const metalPbr = useMemo(() => getBrushedMetalPbrSet(2, 2), []);
  const blueprintMat = useMemo(() => createHologramMaterial("#38bdf8"), []);
  useEffect(() => () => blueprintMat.dispose(), [blueprintMat]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    blueprintMat.uniforms.uTime.value = t;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.45;
    }
    if (armBaseRef.current) {
      armBaseRef.current.rotation.y = Math.sin(t * 0.55) * 0.35 - 0.35;
    }
    if (armUpperRef.current) {
      armUpperRef.current.rotation.z = activeWelding ? 0.52 + Math.sin(t * 1.4) * 0.14 : 0.9;
    }
    if (weldGlowRef.current && weldLightRef.current) {
      const pulse = activeWelding ? (Math.sin(t * 16) > 0.35 ? 1 : 0.15) : 0;
      weldGlowRef.current.visible = activeWelding;
      weldGlowRef.current.scale.setScalar(0.7 + pulse * 0.65);
      weldLightRef.current.intensity = pulse * 6.5;
    }
  });

  return (
    <group position={[0, -0.4, 0]}>
      {/* Animated Robotic Assembly Arm beside the pad */}
      <group position={[-2.95, -1.5, 0.85]}>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.38, 0.46, 0.3, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.75} roughness={0.35} />
        </mesh>
        <group ref={armBaseRef} position={[0, 0.3, 0]}>
          <mesh position={[0, 1.05, 0]} rotation={[0, 0, -0.18]}>
            <boxGeometry args={[0.2, 2.2, 0.2]} />
            <meshStandardMaterial color="#eab308" metalness={0.65} roughness={0.35} />
          </mesh>
          <mesh position={[0.2, 2.05, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
          </mesh>
          <group ref={armUpperRef} position={[0.2, 2.05, 0]}>
            <mesh position={[0.9, 0.2, 0]} rotation={[0, 0, -1.35]}>
              <boxGeometry args={[0.14, 1.85, 0.14]} />
              <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.28} />
            </mesh>
            <mesh ref={weldGlowRef} position={[1.75, 0.4, 0]} visible={false}>
              <sphereGeometry args={[0.12, 8, 8]} />
              <meshBasicMaterial color="#7dd3fc" />
            </mesh>
            <pointLight ref={weldLightRef} position={[1.75, 0.4, 0]} color="#38bdf8" intensity={0} distance={4.5} />
          </group>
        </group>
      </group>

      {/* Hangar Component Storage Rack & Engineering Workstation */}
      <group position={[3.35, -1.5, -0.7]}>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.9, 0.7, 0.9]} />
          <meshStandardMaterial color="#d97706" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[0.05, 0.95, 0]}>
          <boxGeometry args={[0.68, 0.5, 0.68]} />
          <meshStandardMaterial color="#0284c7" roughness={0.45} metalness={0.35} />
        </mesh>
      </group>
      <group position={[-3.3, -1.5, -1.5]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.7, 1.0, 0.45]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.78, 0.24]}>
          <planeGeometry args={[0.5, 0.3]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
      </group>
      {/* Floor safety caution ring */}
      <mesh position={[0, -1.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.7, 3.92, 48]} />
        <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} />
      </mesh>

      {/* Pad Status Beacon Pylons */}
      {[[-2.5, -2.0], [2.5, -2.0], [2.5, 2.0]].map(([px, pz], idx) => (
        <group key={`pylon_${idx}`} position={[px, -1.5, pz]}>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 0.9, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.95, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color={isComplete ? "#22c55e" : "#f59e0b"} />
          </mesh>
        </group>
      ))}

      <group ref={groupRef}>
      {/* Assembly platform */}
      <mesh position={[0, -1.65, 0]} receiveShadow>
        <cylinderGeometry args={[3.2, 3.6, 0.3, 24]} />
        <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.45} />
      </mesh>
      <mesh position={[0, -1.49, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.3, 2.55, 32]} />
        <meshBasicMaterial color={has(7) ? "#22c55e" : "#38bdf8"} side={THREE.DoubleSide} />
      </mesh>

      {/* Holographic wireframe blueprint before Stage 1 */}
      {!has(1) && (
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.95, 1.05, 3.4, 24, 1, true]} />
          <primitive object={blueprintMat} attach="material" />
        </mesh>
      )}

      {/* Stage 1: Primary Structural Frame */}
      {has(1) && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.88, 0.96, 3.4, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} wireframe={!has(2)} />
          </mesh>
          <mesh position={[0, 2.25, 0]}>
            <coneGeometry args={[0.88, 0.95, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.35} wireframe={!has(2)} />
          </mesh>
        </group>
      )}

      {/* Stage 2: Outer Hull & Thermal Shield */}
      {has(2) && (
        <group>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.98, 1.08, 3.1, 28]} />
            <meshStandardMaterial
              map={metalPbr.map}
              roughnessMap={metalPbr.roughnessMap}
              bumpMap={metalPbr.bumpMap}
              bumpScale={0.025}
              color="#e2e8f0"
              metalness={0.58}
              roughness={0.28}
            />
          </mesh>
          <mesh position={[0, -1.2, 0]}>
            <cylinderGeometry args={[1.08, 1.18, 0.35, 28]} />
            <meshStandardMaterial color="#1e293b" metalness={0.42} roughness={0.62} />
          </mesh>
        </group>
      )}

      {/* Supersonic thruster plume preview once Propulsion (Stage 3) is installed */}
      <Phase13ZThrusterPlume
        position={[0, -1.65, 0]}
        throttle={isComplete ? 0.65 : has(3) ? 0.28 : 0}
        radius={0.42}
        length={2.2}
      />

      {/* Stage 3: Propulsion Section */}
      {has(3) && (
        <group position={[0, -1.35, 0]}>
          <mesh position={[0, 0, 0]}>
            <coneGeometry args={[0.72, 0.6, 16, 1, true]} />
            <meshStandardMaterial color="#475569" metalness={0.85} roughness={0.28} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -0.15, 0]}>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshBasicMaterial color="#f97316" />
          </mesh>
        </group>
      )}

      {/* Stage 4: Power System & Dual Solar Arrays */}
      {has(4) && (
        <group position={[0, 0.15, 0]}>
          <mesh position={[-2.15, 0, 0]}>
            <boxGeometry args={[2.1, 0.08, 0.95]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.7} roughness={0.22} />
          </mesh>
          <mesh position={[2.15, 0, 0]}>
            <boxGeometry args={[2.1, 0.08, 0.95]} />
            <meshStandardMaterial color="#1d4ed8" metalness={0.7} roughness={0.22} />
          </mesh>
        </group>
      )}

      {/* Stage 5: Guidance, Sensors & High-Gain Antenna */}
      {has(5) && (
        <group position={[0, 2.75, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <cylinderGeometry args={[0.05, 0.07, 0.75, 8]} />
            <meshStandardMaterial color="#facc15" metalness={0.8} roughness={0.25} />
          </mesh>
          <mesh position={[0, 0.72, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <meshBasicMaterial color="#22c55e" />
          </mesh>
        </group>
      )}

      {/* Stage 6: Crew Life-Support Ring & Windows */}
      {has(6) && (
        <group position={[0, 1.15, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.01, 0.09, 10, 24]} />
            <meshStandardMaterial color="#a855f7" emissive="#7e22ce" emissiveIntensity={0.6} />
          </mesh>
        </group>
      )}

      {/* Stage 7: Four Shock-Absorbing Landing Gear Assemblies */}
      {has(7) &&
        [0, 1, 2, 3].map((i) => {
          const ang = (i * Math.PI) / 2 + Math.PI / 4;
          return (
            <group key={i} position={[Math.cos(ang) * 1.18, -1.25, Math.sin(ang) * 1.18]} rotation={[0, -ang, 0]}>
              <mesh position={[0.25, -0.1, 0]} rotation={[0, 0, -0.5]}>
                <boxGeometry args={[0.12, 0.85, 0.14]} />
                <meshStandardMaterial color="#eab308" metalness={0.7} roughness={0.3} />
              </mesh>
              <mesh position={[0.48, -0.45, 0]}>
                <cylinderGeometry args={[0.22, 0.24, 0.08, 12]} />
                <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.5} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

export default function SpacecraftAssemblyView({ completedStages }: { completedStages: number[] }) {
  return (
    <div className="w-full h-[220px] sm:h-[260px] rounded-2xl overflow-hidden border border-sky-500/35 bg-gradient-to-b from-[#071120] to-[#020617]">
      <Canvas camera={{ position: [0, 1.5, 6.2], fov: 46 }} dpr={[1, 1.5]}>
        <ambientLight intensity={0.62} />
        <hemisphereLight args={["#bae6fd", "#0f172a", 0.55]} />
        <directionalLight position={[6, 9, 6]} intensity={1.35} color="#f8fafc" />
        <directionalLight position={[-5, 4, -4]} intensity={0.65} color="#38bdf8" />
        <pointLight position={[0, 4.2, 1.5]} intensity={1.2} distance={10} color="#fef3c7" />
        <Phase13ZIbl intensity={1.15} exposure={1.06} />
        <ProgressiveSpacecraftModel completedStages={completedStages} />
      </Canvas>
    </div>
  );
}
