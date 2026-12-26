"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import { GlbModel } from "./GlbModel";

export const O2_CITY_POS: [number, number, number] = [-135, 0, -135];

function O2City3DInner() {
  const isMobile =
    typeof window !== "undefined" &&
    (window.innerWidth < 1280 ||
      window.innerHeight < 600 ||
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      navigator.maxTouchPoints > 0);
  const ringShipRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const mothershipRef = useRef<THREE.Group>(null);
  const mechaBotRef = useRef<THREE.Group>(null);
  const mechaSnailRef = useRef<THREE.Group>(null);
  const floraGroupRef = useRef<THREE.Group>(null);
  const earthRef = useRef<THREE.Group>(null);
  const heroMoonRef = useRef<THREE.Group>(null);
  const asteroidRef = useRef<THREE.Group>(null);
  const biomeOrbRef = useRef<THREE.Group>(null);
  const spaceStationRef = useRef<THREE.Group>(null);
  const lakeRef = useRef<THREE.Mesh>(null);
  const skylineRef = useRef<THREE.InstancedMesh>(null);
  const skylineData = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => {
        const ang = (i / 18) * Math.PI * 2;
        // Leave the South-East entrance boulevard wide open so nothing blocks the approach camera
        const r = Math.sin(ang) > 0.65 && Math.cos(ang) > -0.35 ? 24.5 : 21.8 + (i % 3) * 1.4;
        const h = 6.5 + (i % 5) * 3.1;
        return {
          skip: Math.sin(ang) > 0.55 && Math.cos(ang) > -0.3 && Math.cos(ang) < 0.78,
          x: Math.cos(ang) * r,
          z: Math.sin(ang) * r,
          h,
          w: 1.45 + (i % 2) * 0.55,
          rot: -ang,
        };
      }).filter((b) => !b.skip),
    []
  );

  useEffect(() => {
    const mesh = skylineRef.current;
    if (!mesh) return;
    const d = new THREE.Object3D();
    skylineData.forEach((b, i) => {
      d.position.set(b.x, b.h * 0.5, b.z);
      d.rotation.set(0, b.rot, 0);
      d.scale.set(b.w, b.h, b.w);
      d.updateMatrix();
      mesh.setMatrixAt(i, d.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [skylineData]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ringShipRef.current) {
      ringShipRef.current.position.x = Math.cos(t * 0.25) * 16;
      ringShipRef.current.position.z = Math.sin(t * 0.25) * 16;
      ringShipRef.current.position.y = 17 + Math.sin(t * 0.9) * 0.6;
      ringShipRef.current.rotation.y = -t * 0.25;
      ringShipRef.current.rotation.z = Math.sin(t * 0.5) * 0.08;
    }
    if (satRef.current) {
      satRef.current.position.x = Math.cos(-t * 0.4) * 12;
      satRef.current.position.z = Math.sin(-t * 0.4) * 12;
      satRef.current.position.y = 12.5 + Math.cos(t * 1.1) * 0.45;
      satRef.current.rotation.y = t * 0.8;
    }
    if (mothershipRef.current) {
      mothershipRef.current.position.x = Math.cos(t * 0.14 + 1.8) * 24;
      mothershipRef.current.position.z = Math.sin(t * 0.14 + 1.8) * 24;
      mothershipRef.current.position.y = 21 + Math.sin(t * 0.7) * 0.9;
      mothershipRef.current.rotation.y = t * 0.55;
    }
    if (mechaBotRef.current) {
      mechaBotRef.current.position.x = 3.6 + Math.sin(t * 0.65) * 0.85;
      mechaBotRef.current.position.y = 0.14 + Math.sin(t * 2.6) * 0.05;
      mechaBotRef.current.rotation.y = -0.8 + Math.sin(t * 0.9) * 0.45;
    }
    if (mechaSnailRef.current) {
      const a = t * 0.35;
      mechaSnailRef.current.position.x = Math.cos(a) * 6.8;
      mechaSnailRef.current.position.z = 1.5 + Math.sin(a) * 5.6;
      mechaSnailRef.current.position.y = 0.22 + Math.sin(t * 3.0) * 0.04;
      mechaSnailRef.current.rotation.y = -a;
    }
    if (floraGroupRef.current) {
      floraGroupRef.current.rotation.z = Math.sin(t * 1.2) * 0.015;
    }
    if (earthRef.current) {
      earthRef.current.rotation.y = t * 0.12;
      earthRef.current.position.y = 26 + Math.sin(t * 0.4) * 0.5;
    }
    if (heroMoonRef.current) {
      heroMoonRef.current.rotation.y = t * 0.06;
      heroMoonRef.current.position.y = 32 + Math.cos(t * 0.25) * 0.4;
    }
    if (asteroidRef.current) {
      asteroidRef.current.rotation.x = t * 0.18;
      asteroidRef.current.rotation.y = t * 0.24;
      asteroidRef.current.position.y = 14 + Math.sin(t * 0.7) * 0.7;
    }
    if (biomeOrbRef.current) {
      biomeOrbRef.current.rotation.y = t * 0.22;
      biomeOrbRef.current.position.y = 8.5 + Math.cos(t * 0.8) * 0.45;
    }
    if (spaceStationRef.current) {
      spaceStationRef.current.position.x = Math.cos(t * 0.08) * 22;
      spaceStationRef.current.position.z = Math.sin(t * 0.08) * 22;
      spaceStationRef.current.position.y = 34 + Math.sin(t * 0.35) * 1.1;
      spaceStationRef.current.rotation.y = t * 0.14;
    }
    if (lakeRef.current) {
      lakeRef.current.position.y = 0.14 + Math.sin(t * 2.0) * 0.015;
    }
  });

  return (
    <group position={O2_CITY_POS} scale={1.85}>
      {/* Mega O2 City Foundation Deck (Expanded New O2 World!) */}
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[25.0, 26.2, 0.14, 56]} />
        <meshStandardMaterial color="#1E293B" metalness={0.5} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[24.9, 0.16, 10, 72]} />
        <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} />
      </mesh>

      {/* Mega Pressurized Breathable O2 Geodesic Dome (fast StandardMaterial for mobile WebGL stability) */}
      <mesh>
        <sphereGeometry args={[24.6, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#38BDF8" transparent opacity={0.11} roughness={0.15} side={2} />
      </mesh>
      <mesh>
        <sphereGeometry args={[24.68, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshBasicMaterial color="#7DD3FC" wireframe transparent opacity={0.22} />
      </mesh>

      {/* GPU-Instanced Inner Skyline Skyscrapers (clean horseshoe arc, open entrance boulevard) */}
      <instancedMesh ref={skylineRef} args={[undefined, undefined, skylineData.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#1E293B"
          emissive="#0EA5E9"
          emissiveIntensity={0.24}
          metalness={0.68}
          roughness={0.28}
        />
      </instancedMesh>

      {/* Expanded Central Space Lake */}
      <mesh ref={lakeRef} position={[0, 0.14, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[6.4, 32]} />
        <meshStandardMaterial
          color="#0EA5E9"
          emissive="#0284C7"
          emissiveIntensity={0.42}
          roughness={0.12}
          metalness={0.35}
          transparent
          opacity={0.86}
        />
      </mesh>

      {/* Oxygen Manifold & Cryo Piping Towers */}
      {[-9.5, -7.2, -4.9].map((tx, idx) => (
        <group key={idx} position={[tx, 0, -6.5]}>
          <mesh position={[0, 2.8, 0]} castShadow>
            <cylinderGeometry args={[0.95, 0.95, 5.4, 24]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.78} roughness={0.22} />
          </mesh>
          <mesh position={[0, 5.6, 0]}>
            <sphereGeometry args={[0.95, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={0.9} metalness={0.7} />
          </mesh>
        </group>
      ))}
      <mesh position={[-7.2, 2.4, -6.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 5.4, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.2} metalness={0.8} />
      </mesh>

      {/* Futuristic O2 City Towers & Skyway */}
      {[
        { pos: [6.5, 0, -6.5] as [number, number, number], h: 8.5, w: 2.6, col: "#38BDF8" },
        { pos: [9.8, 0, -3.5] as [number, number, number], h: 6.2, w: 2.2, col: "#22C55E" },
        { pos: [3.2, 0, -8.5] as [number, number, number], h: 5.5, w: 2.0, col: "#A855F7" },
      ].map((b, i) => (
        <group key={i} position={b.pos}>
          <mesh position={[0, b.h / 2, 0]} castShadow>
            <boxGeometry args={[b.w, b.h, b.w]} />
            <meshStandardMaterial color="#0F172A" metalness={0.72} roughness={0.26} />
          </mesh>
          <mesh position={[0, b.h + 0.12, 0]}>
            <boxGeometry args={[b.w + 0.16, 0.18, b.w + 0.16]} />
            <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[0, b.h * 0.55, b.w / 2 + 0.03]}>
            <planeGeometry args={[b.w * 0.65, b.h * 0.55]} />
            <meshStandardMaterial color={b.col} emissive={b.col} emissiveIntensity={0.65} />
          </mesh>
        </group>
      ))}

      {/* Stylized O2 Trees & Alien Foliage */}
      {[
        [-5.2, 0, 5.2],
        [-3.0, 0, 7.2],
        [4.2, 0, 6.2],
        [6.8, 0, 3.8],
        [-8.2, 0, 2.2],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 1.8, 10]} />
            <meshStandardMaterial color="#5C3A21" roughness={0.85} />
          </mesh>
          <mesh position={[0, 2.2, 0]} castShadow>
            <coneGeometry args={[0.95, 2.1, 10]} />
            <meshStandardMaterial color={i % 2 === 0 ? "#16A34A" : "#10B981"} roughness={0.6} />
          </mesh>
        </group>
      ))}

      {/* Original Blender 5.3.0 Rocket Gantry Launch Site (just east of the dome) */}
      <group position={[18.5, 0, 4]} scale={[1.35, 1.35, 1.35]}>
        <Suspense fallback={null}>
          <GlbModel file="original_rocket_gantry.glb" />
        </Suspense>
      </group>

      {/* Original Blender 5.3.0 Space Diner, Cyber Kitchen & Art Gallery Pavilions */}
      <group position={[-19.5, 0, -14.5]} rotation={[0, 0.55, 0]} scale={[1.2, 1.2, 1.2]}>
        <Suspense fallback={null}>
          <GlbModel file="original_space_diner.glb" />
        </Suspense>
        <group position={[2.2, 0.14, 1.6]} rotation={[0, 0.45, 0]} scale={[0.85, 0.85, 0.85]}>
          <Suspense fallback={null}>
            <GlbModel file="user_retro_waiter.glb" />
          </Suspense>
        </group>
      </group>
      <group position={[-14.5, 0.14, 6.5]} rotation={[0, 0.4, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_simple_dome.glb" />
        </Suspense>
      </group>
      <group position={[-5.5, 0.14, -7.2]} rotation={[0, 0.3, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="original_cyber_kitchen.glb" />
        </Suspense>
      </group>
      <group position={[12.5, 0.14, 12.5]} rotation={[0, -0.7, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="original_art_gallery.glb" />
        </Suspense>
        <group position={[1.6, 0.1, 1.4]} scale={[0.75, 0.75, 0.75]} rotation={[0, -0.5, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="user_bastet_statue.glb" />
          </Suspense>
        </group>
      </group>

      {/* Floating Animated Asteroid & Biosphere Terrarium Orb */}
      <group ref={asteroidRef} position={[-26, 14, 18]} scale={[1.6, 1.6, 1.6]}>
        <Suspense fallback={null}>
          <GlbModel file="original_asteroid.glb" />
        </Suspense>
      </group>
      <group ref={biomeOrbRef} position={[8, 8.5, 14]} scale={[1.35, 1.35, 1.35]}>
        <Suspense fallback={null}>
          <GlbModel file="original_biome_orb.glb" />
        </Suspense>
      </group>

      {/* Sketchfab CC-BY Orbiting Space Station (FLOATING HIGH IN SPACE, never on the ground!) + Desktop Market Props */}
      {!isMobile && (
        <>
          <group ref={spaceStationRef} position={[0, 34, 0]} scale={[1.45, 1.45, 1.45]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_space_station.glb" />
            </Suspense>
          </group>
          <group position={[8.2, 0.14, -4.2]} rotation={[0, -0.6, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_vegetable_stand.glb" />
            </Suspense>
          </group>
          <group position={[7.2, 1.0, -4.2]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_rice_vegetables.glb" />
            </Suspense>
          </group>
          <group position={[-10.8, 0.14, -2.5]} rotation={[0, 0.8, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_alien_plants.glb" />
            </Suspense>
          </group>
          <group position={[2.8, 0.14, 14.5]} rotation={[0, 0.25, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="sketchfab_modern_astronaut.glb" />
            </Suspense>
          </group>
        </>
      )}

      {/* Sketchfab CC-BY City Road Layout & Real Trees */}
      <group position={[0, 0.08, 22.5]} scale={[1.2, 1.0, 1.2]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_city_road.glb" />
        </Suspense>
      </group>
      <group position={[-8.8, 0.14, 1.8]} rotation={[0, 0.5, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_trees.glb" />
        </Suspense>
      </group>

      {/* Original Blender 5.3.0 Parking Bay Arch, Lunar Road & Conifer Trees */}
      <group position={[0, 0.14, 11.2]} scale={[1.15, 1.0, 1.15]}>
        <Suspense fallback={null}>
          <GlbModel file="original_parking_bay.glb" />
        </Suspense>
      </group>
      <group position={[0, 0.08, 17.5]} rotation={[0, Math.PI / 2, 0]} scale={[1.2, 1.0, 1.1]}>
        <Suspense fallback={null}>
          <GlbModel file="original_city_road.glb" />
        </Suspense>
      </group>
      {[
        [-7.8, 0.14, 6.2],
        [7.6, 0.14, 6.4],
      ].map((tp, i) => (
        <group key={`ltree-${i}`} position={tp as [number, number, number]} scale={[0.95, 0.95, 0.95]}>
          <Suspense fallback={null}>
            <GlbModel file="original_lunar_tree.glb" />
          </Suspense>
        </group>
      ))}

      {/* Rotating Original Blender 5.3.0 Earth Globe in the Lunar Sky */}
      <group ref={earthRef} position={[-12, 26, -26]} scale={[2.4, 2.4, 2.4]}>
        <Suspense fallback={null}>
          <GlbModel file="original_earth_globe.glb" />
        </Suspense>
      </group>

      {/* User's Uploaded High-Detail Procedural Moon GLB (22 MB -> 952 KB) */}
      <group ref={heroMoonRef} position={[24, 32, -32]} scale={[6.5, 6.5, 6.5]}>
        <Suspense fallback={null}>
          <GlbModel file="user_moon.glb" />
        </Suspense>
      </group>

      {/* Parking Bay Strip + Sketchfab Futuristic Neon Smartcar */}
      <mesh position={[0, 0.14, 11.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.5, 3.2]} />
        <meshStandardMaterial color="#0F172A" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.15, 9.65]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.2, 0.14]} />
        <meshBasicMaterial color="#FFD400" />
      </mesh>
      <group position={[-1.8, 0.14, 11.2]} rotation={[0, 0.4, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_smartcar.glb" />
        </Suspense>
      </group>

      {/* Vegetable Market Stand with Real Photogrammetry Tomato, Carrot, Steamed Dumplings, Roast Chicken & Original Blender Food Platters */}
      <group position={[-1.5, 0, -3.8]}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[6.1, 1.0, 1.3]} />
          <meshStandardMaterial color="#7C3A1D" roughness={0.75} />
        </mesh>
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[6.4, 0.2, 1.6]} />
          <meshStandardMaterial color="#22C55E" roughness={0.5} />
        </mesh>
        <group position={[-2.4, 1.0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_tomato.glb" />
          </Suspense>
        </group>
        <group position={[-1.45, 1.0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_carrot.glb" />
          </Suspense>
        </group>
        <group position={[-0.5, 1.0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_dumplings.glb" />
          </Suspense>
        </group>
        <group position={[0.45, 1.0, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_roast_chicken.glb" />
          </Suspense>
        </group>
        <group position={[1.45, 1.0, 0]} scale={[0.55, 0.55, 0.55]}>
          <Suspense fallback={null}>
            <GlbModel file="original_medhu_vada.glb" />
          </Suspense>
        </group>
        <group position={[2.45, 1.0, 0]} scale={[0.55, 0.55, 0.55]}>
          <Suspense fallback={null}>
            <GlbModel file="original_rice_platter.glb" />
          </Suspense>
        </group>
      </group>

      {/* Original Blender 5.3.0 Animated Mecha Service Bot, Hovering Mecha Snail & Swaying Alien Flora */}
      <group ref={mechaBotRef} position={[3.6, 0.14, 1.8]} rotation={[0, -0.8, 0]} scale={[0.95, 0.95, 0.95]}>
        <Suspense fallback={null}>
          <GlbModel file="original_mecha_bot.glb" />
        </Suspense>
      </group>
      <group ref={mechaSnailRef} position={[6.8, 0.22, 1.5]} scale={[0.95, 0.95, 0.95]}>
        <Suspense fallback={null}>
          <GlbModel file="original_mecha_snail.glb" />
        </Suspense>
      </group>
      <group ref={floraGroupRef}>
        {[
          [-4.2, 0.14, 3.8],
          [4.8, 0.14, 4.2],
          [-3.4, 0.14, -1.2],
        ].map((fp, i) => (
          <group key={`flora-${i}`} position={fp as [number, number, number]} scale={[0.9, 0.9, 0.9]} rotation={[0, i * 1.4, 0]}>
            <Suspense fallback={null}>
              <GlbModel file="original_alien_flora.glb" />
            </Suspense>
          </group>
        ))}
      </group>

      {/* Extra Market Crates: Garlic/Ginger Basket, Potato Sack, Dosa-Bot & Stun Sniper Display */}
      <group position={[-4.9, 0.14, -3.5]} scale={[0.9, 0.9, 0.9]}>
        <Suspense fallback={null}>
          <GlbModel file="original_garlic_ginger_basket.glb" />
        </Suspense>
      </group>
      <group position={[-3.3, 0.14, -2.0]} rotation={[0, 0.35, 0]} scale={[0.88, 0.88, 0.88]}>
        <Suspense fallback={null}>
          <GlbModel file="original_breakfast_bot.glb" />
        </Suspense>
      </group>
      <group position={[2.3, 0.14, -3.5]} scale={[0.9, 0.9, 0.9]}>
        <Suspense fallback={null}>
          <GlbModel file="original_potato_sack.glb" />
        </Suspense>
      </group>
      <group position={[5.8, 0.95, -2.5]} rotation={[0, -0.6, 0.25]} scale={[1.1, 1.1, 1.1]}>
        <Suspense fallback={null}>
          <GlbModel file="sketchfab_sniper_rifle.glb" />
        </Suspense>
      </group>

      {/* Original Blender 5.3.0 Oxygen Manifold & Mars Research Station Outpost */}
      <group position={[-9.5, 0.14, -1.2]} rotation={[0, 0.65, 0]} scale={[1.05, 1.05, 1.05]}>
        <Suspense fallback={null}>
          <GlbModel file="original_oxygen_manifold.glb" />
        </Suspense>
      </group>
      <group position={[18.5, 0, -10.5]} rotation={[0, -0.7, 0]} scale={[1.15, 1.15, 1.15]}>
        <Suspense fallback={null}>
          <GlbModel file="original_mars_station.glb" />
        </Suspense>
      </group>

      {/* Sketchfab CC-BY Space Foliage Clusters around Space Lake */}
      {[
        [-5.8, 0.14, 0.8],
        [5.6, 0.14, 0.6],
      ].map((sp, i) => (
        <group key={`sfoliage-${i}`} position={sp as [number, number, number]} rotation={[0, i * 2.1, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sketchfab_space_foliage.glb" />
          </Suspense>
        </group>
      ))}

      {/* Original Blender 5.3.0 Apollo CSM Monument outside the Dome */}
      <group position={[-18.5, 0, 2]} scale={[1.4, 1.4, 1.4]}>
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <cylinderGeometry args={[2.2, 2.5, 0.4, 24]} />
          <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.5} />
        </mesh>
        <group position={[0, 0.4, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="original_apollo_csm.glb" />
          </Suspense>
        </group>
      </group>

      {/* Orbiting Original Blender 5.3.0 Ring Ship Overhead */}
      <group ref={ringShipRef} position={[0, 17, 0]} scale={[1.15, 1.15, 1.15]}>
        <Suspense fallback={null}>
          <GlbModel file="original_ring_ship.glb" />
        </Suspense>
      </group>

      {/* Hovering Original Blender 5.3.0 UFO Mothership */}
      <group ref={mothershipRef} position={[0, 21, 0]} scale={[1.35, 1.35, 1.35]}>
        <Suspense fallback={null}>
          <GlbModel file="original_mothership.glb" />
        </Suspense>
      </group>

      {/* Orbiting Space Satellite (Original Blender 5.3.0 GLB) */}
      <group ref={satRef} position={[0, 12.5, 0]} scale={[0.9, 0.9, 0.9]}>
        <Suspense fallback={null}>
          <GlbModel file="original_orbit_satellite.glb" />
        </Suspense>
      </group>

      {/* Sketchfab CC-BY Sci-Fi Skyscraper Towers framing Moon City World */}
      {[
        [-22, 0, -24, 0.4, 1.1],
        [24, 0, -22, -0.8, 1.25],
        [-28, 0, 16, 1.1, 0.95],
      ].map(([x, y, z, ry, s], i) => (
        <group key={`sftower-${i}`} position={[x, y, z]} rotation={[0, ry, 0]} scale={s}>
          <Suspense fallback={null}>
            <GlbModel file="sf_city_tower.glb" />
          </Suspense>
        </group>
      ))}

      {/* Sketchfab CC-BY-NC Stylized Colony Buildings Complex (Storage, Lab, Landing Pad) */}
      <group position={[18, 0, 22]} rotation={[0, -0.5, 0]} scale={1.1}>
        <Suspense fallback={null}>
          <GlbModel file="sf_colony_buildings.glb" />
        </Suspense>
      </group>

      {/* Sketchfab CC-BY-SA Modular Roads Arch & Futuristic Highway Entrance */}
      <group position={[-4, 0, 32]} rotation={[0, 0.15, 0]} scale={1.0}>
        <Suspense fallback={null}>
          <GlbModel file="sf_roads_arch.glb" />
        </Suspense>
      </group>

      {/* Sketchfab CC-BY Sci-Fi Boulevard Street Lamps */}
      {[
        [-5, 0, 22, 0],
        [5, 0, 22, Math.PI],
      ].map(([x, y, z, ry], i) => (
        <group key={`sflamp-${i}`} position={[x, y + 0.12, z]} rotation={[0, ry, 0]}>
          <Suspense fallback={null}>
            <GlbModel file="sf_scifi_lamp.glb" />
          </Suspense>
        </group>
      ))}

      {/* Sketchfab CC-BY All-Terrain Courier Robot */}
      <group position={[9.5, 0.14, 12.5]} rotation={[0, -2.4, 0]}>
        <Suspense fallback={null}>
          <GlbModel file="sf_courier_robot.glb" />
        </Suspense>
      </group>

      <Html position={[0, 26.2, 0]} center zIndexRange={[10, 0]}>
        <div className="px-3.5 py-1 bg-[#000015]/90 border-2 border-[#38BDF8] rounded-full text-xs font-display font-bold uppercase text-[#7DD3FC] whitespace-nowrap shadow-xl pointer-events-none">
          NEW O2 WORLD • MEGA METROPOLIS
        </div>
      </Html>
    </group>
  );
}

export const O2City3D = React.memo(O2City3DInner);
