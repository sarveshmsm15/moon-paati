"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel } from "./GlbModel";
import {
  AMUSEMENT_PARK_POS,
  FURNITURE_CATALOG,
  HOME_PLOT_POS,
  PET_CATALOG,
  PET_WORLD_POS,
  type ExpeditionSiteDef,
  type OwnedPet,
  type PlacedFurniture,
} from "@moon-paati/game-core";

function AnimatedFerrisWheel() {
  const url = getAssetPath("/models/sf_ferris_wheel.glb");
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const act = actions[names[0]];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref}>
      <primitive object={cloned} />
    </group>
  );
}

function AnimatedPetCat() {
  const url = getAssetPath("/models/sf_pet_cat.glb");
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => cloneSkinned(scene) as THREE.Group, [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const clip = names.find((n) => /jump/i.test(n)) || names[0];
    const act = actions[clip];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref}>
      <primitive object={cloned} />
    </group>
  );
}

function AnimatedPetDog() {
  const url = getAssetPath("/models/sf_pet_dog.glb");
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => cloneSkinned(scene) as THREE.Group, [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const act = actions[names[0]];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref}>
      <primitive object={cloned} />
    </group>
  );
}

function AnimatedPetFox() {
  const url = getAssetPath("/models/sf_pet_fox.glb");
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => cloneSkinned(scene) as THREE.Group, [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const clip = names.find((n) => /idle|survey|walk/i.test(n)) || names[0];
    const act = actions[clip];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref}>
      <primitive object={cloned} />
    </group>
  );
}

function AnimatedCarousel() {
  const url = getAssetPath("/models/sf_carousel.glb");
  const { scene, animations } = useGLTF(url);
  const ref = useRef<THREE.Group>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const { actions, names } = useAnimations(animations, ref);
  useEffect(() => {
    if (!names.length) return;
    const act = actions[names[0]];
    act?.reset().fadeIn(0.2).play();
    return () => {
      act?.fadeOut(0.15);
    };
  }, [actions, names]);
  return (
    <group ref={ref}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * PHASE 8A: Colorful Futuristic Lunar Amusement Park at [145, 0, -210].
 * Animated Giant Ferris Wheel, Space Carousel, Roller Coaster track + moving car & Zero-G Trampoline.
 */
function LunarAmusementPark3DInner() {
  const ferrisRef = useRef<THREE.Group>(null);
  const coasterCarRef = useRef<THREE.Group>(null);
  const swingRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ferrisRef.current) ferrisRef.current.rotation.z = t * 0.25;
    if (swingRef.current) swingRef.current.rotation.y = -t * 0.9;
    if (coasterCarRef.current) {
      const a = t * 0.95;
      coasterCarRef.current.position.set(
        Math.cos(a) * 18,
        4.2 + Math.sin(a * 2) * 3.1,
        Math.sin(a) * 14
      );
      coasterCarRef.current.rotation.y = -a;
    }
  });

  return (
    <group position={AMUSEMENT_PARK_POS}>
      {/* Vibrant Neon Park Plaza */}
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[35, 37, 0.14, 48]} />
        <meshStandardMaterial color="#1E1033" roughness={0.65} metalness={0.35} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[34.8, 0.28, 8, 64]} />
        <meshStandardMaterial color="#E879F9" emissive="#C026D3" emissiveIntensity={1.6} />
      </mesh>

      {/* Real Sketchfab CC-BY Animated Ferris Wheel (sf_ferris_wheel.glb • 816 KB) */}
      <group position={[-11, 0.14, -8]}>
        <Suspense fallback={null}>
          <AnimatedFerrisWheel />
        </Suspense>
      </group>

      {/* Real Sketchfab CC-BY 4.0 Animated Merry-Go-Round Carousel (sf_carousel.glb) */}
      <group position={[12, 0.14, 9]}>
        <Suspense
          fallback={
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[6.4, 6.8, 0.7, 28]} />
              <meshStandardMaterial color="#F472B6" roughness={0.4} metalness={0.3} />
            </mesh>
          }
        >
          <AnimatedCarousel />
        </Suspense>
      </group>

      {/* Flying Swing Tower */}
      <group position={[-15, 0.14, 14]}>
        <mesh position={[0, 5.5, 0]}>
          <cylinderGeometry args={[0.7, 1.3, 11, 14]} />
          <meshStandardMaterial color="#60A5FA" metalness={0.5} roughness={0.3} />
        </mesh>
        <group ref={swingRef} position={[0, 10.6, 0]}>
          <mesh>
            <cylinderGeometry args={[5.8, 5.2, 0.6, 16]} />
            <meshStandardMaterial color="#E879F9" emissive="#9333EA" emissiveIntensity={1.0} />
          </mesh>
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 4.9, -2.5, Math.sin(a) * 4.9]}>
                <boxGeometry args={[0.9, 0.5, 0.9]} />
                <meshStandardMaterial color="#FDE047" emissive="#CA8A04" emissiveIntensity={0.9} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Banked Lunar Roller Coaster Loop + Real Sketchfab Bullet Coaster Car (sf_coaster_car.glb) */}
      <group position={[4, 0.14, 2]}>
        <mesh position={[0, 4.2, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.25, 0.95, 1]}>
          <torusGeometry args={[14.5, 0.35, 8, 48]} />
          <meshStandardMaterial color="#22D3EE" emissive="#0891B2" emissiveIntensity={1.25} />
        </mesh>
        <group ref={coasterCarRef}>
          <Suspense fallback={null}>
            <GlbModel
              file="sf_coaster_car.glb"
              scale={1.35}
              rotation={[0, Math.PI / 2, 0]}
              fallback={
                <mesh>
                  <boxGeometry args={[2.2, 1.2, 3.8]} />
                  <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.5} />
                </mesh>
              }
            />
          </Suspense>
        </group>
      </group>

      {/* Arcade Gaming Cabinets Trio (sf_arcade_cabinet.glb) */}
      {[-3, 0, 3].map((ax) => (
        <group key={ax} position={[ax - 18, 0.14, -18]} rotation={[0, 0.55, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_arcade_cabinet.glb" scale={1.15} />
          </Suspense>
        </group>
      ))}

      {/* Futuristic Hoverboard Display Pad (sf_hoverboard.glb) */}
      <group position={[21, 0.95, -5]} rotation={[0, -0.6, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_hoverboard.glb" scale={2.8} />
        </Suspense>
      </group>

      {/* Zero-G Bounce Trampoline Pad */}
      <group position={[12, 0.16, -15]}>
        <mesh>
          <cylinderGeometry args={[5.2, 5.6, 0.45, 28]} />
          <meshStandardMaterial color="#4ADE80" emissive="#16A34A" emissiveIntensity={1.2} />
        </mesh>
      </group>

      <Html position={[0, 27, 0]} center zIndexRange={[10, 0]}>
        <div className="px-4 py-1 bg-[#2E1065]/94 border-2 border-[#E879F9] rounded-full text-xs font-display font-bold uppercase text-[#F5D0FE] whitespace-nowrap shadow-xl pointer-events-none">
          LUNAR AMUSEMENT PARK • 10 RIDES
        </div>
      </Html>
    </group>
  );
}

export const LunarAmusementPark3D = React.memo(LunarAmusementPark3DInner);

/**
 * PHASE 8B: Cozy Moon Pet World & Adoption Sanctuary at [-140, 0, -215].
 */
function MoonPetWorld3DInner() {
  const hopRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (hopRef.current) {
      hopRef.current.position.y = 0.65 + Math.abs(Math.sin(clock.getElapsedTime() * 3.0)) * 0.45;
      hopRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });

  return (
    <group position={PET_WORLD_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[20, 21.5, 0.14, 40]} />
        <meshStandardMaterial color="#14532D" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[19.8, 0.22, 8, 56]} />
        <meshStandardMaterial color="#F472B6" emissive="#DB2777" emissiveIntensity={1.35} />
      </mesh>
      {/* Translucent Sanctuary Dome */}
      <mesh position={[0, 0.14, 0]}>
        <sphereGeometry args={[13.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#FBCFE8" transparent opacity={0.14} roughness={0.1} metalness={0.2} />
      </mesh>
      {/* Cozy Pet House */}
      <mesh position={[-4.5, 1.4, -3.5]}>
        <boxGeometry args={[4.2, 2.8, 3.6]} />
        <meshStandardMaterial color="#FDE68A" roughness={0.6} />
      </mesh>
      <mesh position={[-4.5, 3.4, -3.5]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.4, 1.8, 4]} />
        <meshStandardMaterial color="#F472B6" roughness={0.5} />
      </mesh>
      {/* Real Sketchfab CC-BY Animated Stylized Cat, Puppy, Fox & Bunny Mascots */}
      <group position={[3.2, 0.16, 2.5]} scale={1.85}>
        <Suspense fallback={null}>
          <AnimatedPetCat />
        </Suspense>
      </group>
      <group position={[0.4, 0.16, 4.6]} scale={1.6} rotation={[0, 0.55, 0]}>
        <Suspense fallback={null}>
          <AnimatedPetDog />
        </Suspense>
      </group>
      <group position={[5.6, 0.16, -2.0]} scale={1.45} rotation={[0, -1.1, 0]}>
        <Suspense fallback={null}>
          <AnimatedPetFox />
        </Suspense>
      </group>
      <group position={[-2.2, 0.16, 5.2]} scale={1.6} rotation={[0, 0.85, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_pet_rabbit.glb" />
        </Suspense>
      </group>
      <Html position={[0, 15.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#4A044E]/92 border-2 border-[#F472B6] rounded-full text-xs font-display font-bold uppercase text-[#FBCFE8] whitespace-nowrap shadow-xl pointer-events-none">
          MOON PET WORLD • SANCTUARY
        </div>
      </Html>
    </group>
  );
}

export const MoonPetWorld3D = React.memo(MoonPetWorld3DInner);

/**
 * PHASE 8C: Player-Owned Customizable Home Plot at [-105, 0, 245].
 * Renders the player's actual chosen home design, wall color & placed furniture!
 */
function PlayerHomePlot3DInner({
  styleId,
  wallColor,
  furniture,
  paintingUrl = null,
}: {
  styleId: string;
  wallColor: string;
  furniture: PlacedFurniture[];
  paintingUrl?: string | null;
}) {
  const [paintTex, setPaintTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!paintingUrl) {
      setPaintTex(null);
      return;
    }
    const loader = new THREE.TextureLoader();
    let cancelled = false;
    loader.load(paintingUrl, (tex) => {
      if (cancelled) return;
      tex.colorSpace = THREE.SRGBColorSpace;
      setPaintTex(tex);
    });
    return () => {
      cancelled = true;
    };
  }, [paintingUrl]);
  return (
    <group position={HOME_PLOT_POS}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[18, 19.5, 0.14, 36]} />
        <meshStandardMaterial color="#0F172A" roughness={0.78} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[17.8, 0.2, 8, 52]} />
        <meshStandardMaterial color={wallColor} emissive={wallColor} emissiveIntensity={0.85} />
      </mesh>

      {/* Dynamic House Shell */}
      {styleId === "glass" ? (
        <mesh position={[0, 3.2, -3.5]}>
          <boxGeometry args={[13, 6.2, 9]} />
          <meshStandardMaterial color={wallColor} transparent opacity={0.42} roughness={0.12} metalness={0.4} />
        </mesh>
      ) : styleId === "villa" ? (
        <group position={[0, 0.14, -3.5]}>
          <mesh position={[0, 2.8, 0]}>
            <boxGeometry args={[15, 5.6, 10]} />
            <meshStandardMaterial color={wallColor} roughness={0.4} metalness={0.15} />
          </mesh>
          <mesh position={[0, 6.2, 0]}>
            <boxGeometry args={[16.5, 0.8, 11.4]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.28} />
          </mesh>
        </group>
      ) : styleId === "crystal" ? (
        <mesh position={[0, 4.4, -3.5]}>
          <octahedronGeometry args={[6.4, 0]} />
          <meshStandardMaterial color={wallColor} emissive={wallColor} emissiveIntensity={0.35} roughness={0.2} metalness={0.45} />
        </mesh>
      ) : styleId === "observatory" ? (
        <group position={[0, 0.14, -3.5]}>
          <mesh position={[0, 3.4, 0]}>
            <cylinderGeometry args={[6.2, 7.2, 6.8, 24]} />
            <meshStandardMaterial color={wallColor} roughness={0.38} />
          </mesh>
          <mesh position={[0, 6.8, 0]}>
            <sphereGeometry args={[6.3, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#6EE7B7" transparent opacity={0.5} roughness={0.15} />
          </mesh>
        </group>
      ) : (
        <mesh position={[0, 0.14, -3.5]}>
          <sphereGeometry args={[6.8, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={wallColor} roughness={0.35} metalness={0.18} />
        </mesh>
      )}

      {/* Placed Furniture Items in Live 3D Courtyard Grid */}
      {furniture.map((f) => {
        const def = FURNITURE_CATALOG.find((d) => d.id === f.itemId);
        if (!def) return null;
        const fx = (f.gx - 2) * 2.4;
        const fz = 3.2 + f.gz * 2.1;
        return (
          <group key={f.uid} position={[fx, 0.14, fz]} rotation={[0, f.rot * (Math.PI / 2), 0]}>
            {f.itemId === "sofa" ? (
              <Suspense fallback={null}>
                <GlbModel file="sf_sofa.glb" />
              </Suspense>
            ) : f.itemId === "bed" ? (
              <Suspense fallback={null}>
                <GlbModel file="sf_bed.glb" scale={1.05} />
              </Suspense>
            ) : f.itemId === "table" || f.itemId === "desk" ? (
              <Suspense fallback={null}>
                <GlbModel file="sf_table.glb" scale={1.2} />
              </Suspense>
            ) : (
              <mesh position={[0, def.height * 0.5, 0]}>
                <boxGeometry args={[1.35, def.height, 1.05]} />
                <meshStandardMaterial color={def.color} roughness={0.45} metalness={0.2} />
              </mesh>
            )}
          </group>
        );
      })}

      {/* Live Framed Gallery Wall displaying player's Creative Studio Painting */}
      <group position={[8.6, 2.6, 1.8]} rotation={[0, -0.45, 0]}>
        <mesh>
          <boxGeometry args={[4.4, 2.9, 0.25]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.14]}>
          <planeGeometry args={[3.9, 2.45]} />
          <meshStandardMaterial
            key={paintTex ? "has-art" : "no-art"}
            map={paintTex}
            color={paintTex ? "#FFFFFF" : "#1E293B"}
            roughness={0.45}
          />
        </mesh>
      </group>

      <Html position={[0, 10.5, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#0F172A]/94 border-2 border-[#7DD3FC] rounded-full text-xs font-display font-bold uppercase text-[#E0F2FE] whitespace-nowrap shadow-xl pointer-events-none">
          YOUR MOON HOME • {furniture.length} ITEMS
        </div>
      </Html>
    </group>
  );
}

export const PlayerHomePlot3D = React.memo(PlayerHomePlot3DInner);

/**
 * PHASE 8B: Live Adopted Pet smoothly following the player all over the Moon!
 */
function ActivePetFollower3DInner({
  pet,
  playerPosRef,
}: {
  pet: OwnedPet | null;
  playerPosRef: React.MutableRefObject<THREE.Vector3>;
}) {
  const ref = useRef<THREE.Group>(null);
  const spec = pet ? PET_CATALOG.find((p) => p.id === pet.speciesId) : null;

  useFrame(({ clock }, delta) => {
    if (!ref.current || !pet) return;
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const tx = playerPosRef.current.x + 1.15;
    const tz = playerPosRef.current.z - 0.85;
    const dx = tx - ref.current.position.x;
    const dz = tz - ref.current.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 14) {
      ref.current.position.set(tx, playerPosRef.current.y + 0.5, tz);
    } else if (d > 0.15) {
      ref.current.position.x += dx * (1 - Math.exp(-5.0 * dt));
      ref.current.position.z += dz * (1 - Math.exp(-5.0 * dt));
      ref.current.rotation.y = Math.atan2(dx, dz);
    }
    ref.current.position.y = playerPosRef.current.y + 0.42 + Math.abs(Math.sin(t * 4.5)) * 0.24;
  });

  if (!pet || !spec) return null;

  return (
    <group ref={ref}>
      <Suspense fallback={null}>
        <AnimatedPetCat />
      </Suspense>
      <Html position={[0, 1.25, 0]} center zIndexRange={[10, 0]}>
        <div
          className="px-1.5 py-0.5 bg-[#070B14]/88 border rounded-full text-[8px] font-display font-bold whitespace-nowrap pointer-events-none"
          style={{ borderColor: spec.color, color: spec.color }}
        >
          {spec.emoji} {pet.name}
        </div>
      </Html>
    </group>
  );
}

export const ActivePetFollower3D = React.memo(ActivePetFollower3DInner);

/**
 * PHASE 7F: Seeded Hidden Caves, Meteor Crash Sites & Treasure Chests across the outer Moon ring.
 */
function ExpeditionCaves3DInner({
  sites,
  openedIds,
}: {
  sites: ExpeditionSiteDef[];
  openedIds: string[];
}) {
  return (
    <group>
      {sites.map((site) => {
        const opened = openedIds.includes(site.id);
        return (
          <group key={site.id} position={site.pos}>
            {/* Cave / Meteor Arch Mound */}
            <mesh position={[0, 2.2, -2.5]}>
              <dodecahedronGeometry args={[4.4, 0]} />
              <meshStandardMaterial color="#334155" roughness={0.92} metalness={0.12} />
            </mesh>
            <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[5.2, 0.18, 8, 28]} />
              <meshStandardMaterial
                color={opened ? "#475569" : "#FACC15"}
                emissive={opened ? "#0F172A" : "#D97706"}
                emissiveIntensity={opened ? 0.1 : 1.4}
              />
            </mesh>
            {/* Real Sketchfab CC-BY 4.0 Treasure Chest (sf_treasure_chest.glb) */}
            {!opened && (
              <group position={[0, 0.12, 1.4]} rotation={[0, 0.2, 0]}>
                <Suspense fallback={null}>
                  <GlbModel
                    file="sf_treasure_chest.glb"
                    scale={1.35}
                    fallback={
                      <mesh position={[0, 0.55, 0]}>
                        <boxGeometry args={[1.6, 1.1, 1.1]} />
                        <meshStandardMaterial color="#FACC15" emissive="#F59E0B" emissiveIntensity={1.2} metalness={0.6} roughness={0.28} />
                      </mesh>
                    }
                  />
                </Suspense>
              </group>
            )}
            <Html position={[0, 7.2, 0]} center zIndexRange={[10, 0]}>
              <div className="px-2.5 py-0.5 bg-[#0F172A]/92 border border-[#FACC15] rounded-full text-[9px] font-display font-bold uppercase text-[#FDE68A] whitespace-nowrap pointer-events-none">
                {site.emoji} {site.name} {opened ? "✓" : "• CHEST"}
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

export const ExpeditionCaves3D = React.memo(ExpeditionCaves3DInner);
