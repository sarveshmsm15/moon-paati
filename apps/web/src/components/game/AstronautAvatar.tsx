"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useAnimations, useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import type { AnimationState, AstronautCustomization } from "@moon-paati/shared-types";
import { getAssetPath } from "@/lib/assetPath";
import { GlbModel, ModelErrorBoundary } from "./GlbModel";

interface AstronautAvatarProps {
  position: [number, number, number];
  rotationY: number;
  animation: AnimationState;
  customization: AstronautCustomization;
  label?: string;
  showCompanionDrone?: boolean;
  isFloating?: boolean;
  isFiring?: boolean;
  equipBlaster?: boolean;
}

const _wristWorldPos = new THREE.Vector3();
const _wristWorldQuat = new THREE.Quaternion();
const _bodyWorldQuat = new THREE.Quaternion();
const _gripOffsetLocal = new THREE.Vector3(0.02, -0.02, 0.08);
const _rotatedGripOffset = new THREE.Vector3();
const _blasterAlignQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, Math.PI * 0.5, 0));

function AnimatedAstronautHq({
  animation,
  isFloating,
  wristBoneRef,
}: {
  animation: AnimationState;
  isFloating: boolean;
  wristBoneRef: React.MutableRefObject<THREE.Object3D | null>;
}) {
  const url = getAssetPath("/models/astronaut_hq.glb");
  const { scene, animations } = useGLTF(url);
  const groupRef = useRef<THREE.Group>(null);

  const clonedScene = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Group;
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = 1.25;
          }
        }
      }
    });
    return copy;
  }, [scene]);

  useEffect(() => {
    let found: THREE.Object3D | null = null;
    clonedScene.traverse((obj) => {
      if (!found && obj.name && /r_?wrist|righthand|r_?hand/i.test(obj.name)) {
        found = obj;
      }
    });
    wristBoneRef.current = found;
    return () => {
      wristBoneRef.current = null;
    };
  }, [clonedScene, wristBoneRef]);

  const { actions, names } = useAnimations(animations, groupRef);

  useEffect(() => {
    if (!names.length) return;
    let targetClip = "idle";
    if (animation === "run" || animation === "walk") {
      targetClip = names.includes("moon_walk") ? "moon_walk" : names[0];
    } else if (animation === "jump") {
      targetClip = names.includes("floating") ? "floating" : names[0];
    } else if (isFloating && names.includes("floating")) {
      targetClip = "floating";
    } else if (names.includes("idle")) {
      targetClip = "idle";
    } else {
      targetClip = names[0];
    }

    const active = actions[targetClip];
    if (!active) return;

    Object.entries(actions).forEach(([key, action]) => {
      if (key !== targetClip && action && action.isRunning()) {
        action.fadeOut(0.22);
      }
    });

    active.reset();
    active.timeScale =
      animation === "run" ? 1.55 : animation === "walk" ? 1.15 : 1.0;
    active.fadeIn(0.22).play();

    return () => {
      active.fadeOut(0.18);
    };
  }, [actions, names, animation, isFloating]);

  return (
    <group ref={groupRef}>
      <primitive object={clonedScene} />
    </group>
  );
}

function AstronautAvatarInner({
  position,
  rotationY,
  animation,
  customization,
  label,
  showCompanionDrone = false,
  isFloating = true,
  isFiring = false,
  equipBlaster = true,
}: AstronautAvatarProps) {
  const bodyRef = useRef<THREE.Group>(null);
  const blasterRef = useRef<THREE.Group>(null);
  const wristBoneRef = useRef<THREE.Object3D | null>(null);
  const droneRef = useRef<THREE.Group>(null);
  const recoilRef = useRef(0);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (isFiring) {
      recoilRef.current = 0.24;
    } else {
      recoilRef.current *= 0.82;
    }
    if (bodyRef.current) {
      if (isFloating) {
        bodyRef.current.position.y = 0.72 + Math.sin(t * 2.4) * 0.16;
        bodyRef.current.position.z = -recoilRef.current * 0.45;
        const targetTilt = (animation === "run" ? 0.3 : animation === "walk" ? 0.16 : 0.05) - recoilRef.current * 0.3;
        bodyRef.current.rotation.x += (targetTilt - bodyRef.current.rotation.x) * 0.18;
        bodyRef.current.rotation.z = Math.sin(t * 1.6) * 0.05;
      } else {
        bodyRef.current.position.z = -recoilRef.current * 0.3;
        bodyRef.current.rotation.x += (-recoilRef.current * 0.2 - bodyRef.current.rotation.x) * 0.18;
        if (animation === "run") {
          bodyRef.current.position.y = Math.abs(Math.sin(t * 11)) * 0.12;
          bodyRef.current.rotation.z = Math.sin(t * 11) * 0.04;
        } else if (animation === "walk") {
          bodyRef.current.position.y = Math.abs(Math.sin(t * 7)) * 0.05;
          bodyRef.current.rotation.z = Math.sin(t * 7) * 0.02;
        } else {
          bodyRef.current.position.y = 0;
          bodyRef.current.rotation.z = 0;
        }
      }

      // Lock the blaster cleanly to the astronaut's REAL R_Wrist skeletal bone every frame!
      if (blasterRef.current && wristBoneRef.current) {
        wristBoneRef.current.updateWorldMatrix(true, false);
        bodyRef.current.updateWorldMatrix(true, false);
        wristBoneRef.current.getWorldPosition(_wristWorldPos);
        bodyRef.current.worldToLocal(_wristWorldPos);
        wristBoneRef.current.getWorldQuaternion(_wristWorldQuat);
        bodyRef.current.getWorldQuaternion(_bodyWorldQuat);
        blasterRef.current.quaternion
          .copy(_bodyWorldQuat)
          .invert()
          .multiply(_wristWorldQuat)
          .multiply(_blasterAlignQuat);
        _rotatedGripOffset.copy(_gripOffsetLocal).applyQuaternion(blasterRef.current.quaternion);
        blasterRef.current.position.copy(_wristWorldPos).add(_rotatedGripOffset);
      }
    }
    if (droneRef.current) {
      droneRef.current.position.y = 1.65 + Math.sin(t * 3.2) * 0.14;
      droneRef.current.rotation.y = Math.sin(t * 0.9) * 0.25;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {label && (
        <Html position={[0, isFloating ? 2.85 : 2.35, 0]} center distanceFactor={10}>
          <div className="px-2 py-0.5 bg-[#000015]/85 border border-[#D91F40]/70 rounded text-[9px] font-orbitron font-bold uppercase tracking-wider text-white whitespace-nowrap pointer-events-none">
            {label}
          </div>
        </Html>
      )}

      <group ref={bodyRef}>
        <ModelErrorBoundary fallback={<GlbModel file="astronaut.glb" />}>
          <Suspense fallback={<GlbModel file="astronaut.glb" />}>
            <AnimatedAstronautHq
              animation={animation}
              isFloating={isFloating}
              wristBoneRef={wristBoneRef}
            />
          </Suspense>
        </ModelErrorBoundary>

        {/* Blaster dynamically locked directly into the astronaut's real Right Wrist bone */}
        {equipBlaster && (
          <group ref={blasterRef} position={[0.38, 0.98, 0.34]} scale={0.72}>
            <Suspense fallback={null}>
              <GlbModel file="sf_hand_blaster.glb" />
            </Suspense>
            {isFiring && (
              <mesh position={[0, 0, 0.6]}>
                <sphereGeometry args={[0.18, 10, 10]} />
                <meshStandardMaterial color="#FEF08A" emissive="#38BDF8" emissiveIntensity={4} transparent opacity={0.95} />
              </mesh>
            )}
          </group>
        )}
        {isFloating && (
          <group position={[0, 0.72, -0.32]}>
            <mesh position={[-0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.06, 0.28, 8]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.8} />
            </mesh>
            <mesh position={[0.18, 0, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.06, 0.28, 8]} />
              <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={2.2} transparent opacity={0.8} />
            </mesh>
          </group>
        )}
      </group>

      {/* Hero Tactical Ring */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.62, 24]} />
        <meshBasicMaterial
          color={customization.visorTint || "#38BDF8"}
          transparent
          opacity={0.75}
          side={2}
        />
      </mesh>

      {/* Hovering Companion Drone Bot */}
      {showCompanionDrone && (
        <group ref={droneRef} position={[-0.95, 1.65, -0.3]}>
          <Suspense fallback={null}>
            <GlbModel file="drone.glb" />
          </Suspense>
          <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.09, 0.22, 10]} />
            <meshStandardMaterial color="#38BDF8" emissive="#38BDF8" emissiveIntensity={1.6} transparent opacity={0.85} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export const AstronautAvatar = React.memo(AstronautAvatarInner);
