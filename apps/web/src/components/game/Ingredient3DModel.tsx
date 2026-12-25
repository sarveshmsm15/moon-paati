"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type * as THREE from "three";

function Ingredient3DModelInner({
  itemId,
  position,
}: {
  itemId: string;
  position: [number, number, number];
}) {
  const ref = useRef<THREE.Group>(null);

  const isSpaceFloating = position[1] > 1.5;

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.y = t * (isSpaceFloating ? 1.85 : 1.4);
      ref.current.position.y =
        position[1] + (isSpaceFloating ? 0 : 0.55) + Math.sin(t * 2.6 + position[0]) * (isSpaceFloating ? 0.24 : 0.1);
    }
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      {/* Golden Ground Pickup Halo for lunar surface OR Cyan Zero-G Orbit Ring for space items */}
      {isSpaceFloating ? (
        <mesh position={[0, position[1], 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.62, 0.78, 24]} />
          <meshBasicMaterial color="#38BDF8" transparent opacity={0.8} side={2} />
        </mesh>
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
          <ringGeometry args={[0.42, 0.6, 24]} />
          <meshBasicMaterial color="#FFD400" transparent opacity={0.78} side={2} />
        </mesh>
      )}

      <group ref={ref} position={[0, isSpaceFloating ? position[1] : 0.55, 0]} scale={isSpaceFloating ? 1.45 : 1.25}>
        {itemId === "crater_tomato" && (
          <group>
            <mesh scale={[1, 0.82, 1]}>
              <sphereGeometry args={[0.26, 20, 16]} />
              <meshStandardMaterial color="#EF4444" roughness={0.22} metalness={0.05} />
            </mesh>
            <mesh position={[0, 0.22, 0]}>
              <cylinderGeometry args={[0.025, 0.03, 0.1, 8]} />
              <meshStandardMaterial color="#15803D" roughness={0.6} />
            </mesh>
            {[0, 1, 2, 3, 4].map((i) => (
              <mesh
                key={i}
                position={[Math.cos((i * Math.PI * 2) / 5) * 0.09, 0.2, Math.sin((i * Math.PI * 2) / 5) * 0.09]}
                rotation={[0.3, (i * Math.PI * 2) / 5, 0]}
              >
                <boxGeometry args={[0.12, 0.02, 0.04]} />
                <meshStandardMaterial color="#22C55E" roughness={0.5} />
              </mesh>
            ))}
          </group>
        )}

        {itemId === "crater_onion" && (
          <group>
            <mesh scale={[1, 0.92, 1]}>
              <sphereGeometry args={[0.24, 20, 16]} />
              <meshStandardMaterial color="#A855F7" roughness={0.35} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <coneGeometry args={[0.09, 0.18, 12]} />
              <meshStandardMaterial color="#C084FC" roughness={0.4} />
            </mesh>
            <mesh position={[0, -0.22, 0]}>
              <cylinderGeometry args={[0.05, 0.02, 0.08, 8]} />
              <meshStandardMaterial color="#D97706" roughness={0.8} />
            </mesh>
          </group>
        )}

        {itemId === "green_chili" && (
          <group rotation={[0, 0, -0.35]}>
            <mesh position={[0, 0.02, 0]}>
              <capsuleGeometry args={[0.075, 0.34, 8, 12]} />
              <meshStandardMaterial color="#16A34A" roughness={0.22} metalness={0.05} />
            </mesh>
            <mesh position={[0, -0.22, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.072, 0.16, 10]} />
              <meshStandardMaterial color="#16A34A" roughness={0.22} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <cylinderGeometry args={[0.02, 0.025, 0.1, 8]} />
              <meshStandardMaterial color="#65A30D" roughness={0.6} />
            </mesh>
          </group>
        )}

        {itemId === "moon_curry_leaves" && (
          <group>
            <mesh rotation={[0, 0, 0.2]}>
              <cylinderGeometry args={[0.015, 0.02, 0.45, 8]} />
              <meshStandardMaterial color="#166534" roughness={0.6} />
            </mesh>
            {[-0.14, -0.02, 0.1].map((yOff, idx) => (
              <React.Fragment key={idx}>
                <mesh position={[-0.1, yOff, 0]} rotation={[0.2, 0, 0.5]} scale={[1.3, 0.3, 0.7]}>
                  <sphereGeometry args={[0.08, 10, 8]} />
                  <meshStandardMaterial color="#22C55E" roughness={0.4} />
                </mesh>
                <mesh position={[0.1, yOff + 0.04, 0]} rotation={[0.2, 0, -0.5]} scale={[1.3, 0.3, 0.7]}>
                  <sphereGeometry args={[0.08, 10, 8]} />
                  <meshStandardMaterial color="#16A34A" roughness={0.4} />
                </mesh>
              </React.Fragment>
            ))}
          </group>
        )}

        {itemId === "starlight_rice" && (
          <group>
            <mesh scale={[1, 1.18, 0.85]}>
              <sphereGeometry args={[0.24, 16, 14]} />
              <meshStandardMaterial color="#FEF3C7" roughness={0.78} />
            </mesh>
            <mesh position={[0, 0.24, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.1, 0.025, 8, 16]} />
              <meshStandardMaterial color="#D97706" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.31, 0]}>
              <coneGeometry args={[0.13, 0.12, 12]} />
              <meshStandardMaterial color="#FDE68A" roughness={0.75} />
            </mesh>
          </group>
        )}

        {itemId === "cooking_oil" && (
          <group>
            <mesh position={[0, -0.05, 0]}>
              <cylinderGeometry args={[0.13, 0.15, 0.32, 16]} />
              <meshStandardMaterial color="#FBBF24" roughness={0.14} metalness={0.35} transparent opacity={0.9} emissive="#D97706" emissiveIntensity={0.25} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.055, 0.1, 0.14, 12]} />
              <meshStandardMaterial color="#F59E0B" roughness={0.2} />
            </mesh>
            <mesh position={[0, 0.27, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.06, 12]} />
              <meshStandardMaterial color="#DC2626" roughness={0.3} />
            </mesh>
          </group>
        )}

        {itemId === "roasted_moon_beans" && (
          <group>
            <mesh position={[0, -0.06, 0]}>
              <cylinderGeometry args={[0.24, 0.15, 0.16, 18]} />
              <meshStandardMaterial color="#92400E" roughness={0.55} />
            </mesh>
            {[
              [-0.08, 0.05, 0.05],
              [0.08, 0.06, -0.04],
              [0, 0.08, 0.02],
              [-0.04, 0.04, -0.08],
              [0.07, 0.04, 0.07],
            ].map(([bx, by, bz], idx) => (
              <mesh key={idx} position={[bx, by, bz]} scale={[1.2, 0.7, 0.85]}>
                <sphereGeometry args={[0.06, 10, 8]} />
                <meshStandardMaterial color="#451A03" roughness={0.35} />
              </mesh>
            ))}
          </group>
        )}

        {itemId === "cosmic_pepper" && (
          <group>
            <mesh>
              <dodecahedronGeometry args={[0.22, 1]} />
              <meshStandardMaterial color="#C026D3" emissive="#7E22CE" emissiveIntensity={0.45} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.03, 0.04, 0.1, 8]} />
              <meshStandardMaterial color="#FACC15" metalness={0.7} roughness={0.25} />
            </mesh>
          </group>
        )}

        {itemId === "health_kit" && (
          <group>
            <mesh>
              <boxGeometry args={[0.38, 0.28, 0.16]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0, 0.085]}>
              <boxGeometry args={[0.16, 0.05, 0.02]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.8} />
            </mesh>
            <mesh position={[0, 0, 0.085]}>
              <boxGeometry args={[0.05, 0.16, 0.02]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={0.8} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function LunarCoin3DInner({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.y = t * 2.2;
      ref.current.position.y = 0.65 + Math.sin(t * 3 + position[0]) * 0.08;
    }
  });

  return (
    <group position={[position[0], 0, position[2]]}>
      <group ref={ref} position={[0, 0.65, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.32, 0.32, 0.07, 24]} />
          <meshStandardMaterial color="#FFD400" emissive="#F59E0B" emissiveIntensity={0.25} metalness={0.85} roughness={0.18} />
        </mesh>
        <mesh rotation={[0, 0, 0]}>
          <torusGeometry args={[0.32, 0.035, 8, 24]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export const Ingredient3DModel = React.memo(Ingredient3DModelInner);
export const LunarCoin3D = React.memo(LunarCoin3DInner);
