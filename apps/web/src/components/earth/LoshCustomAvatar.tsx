"use client";

import React, { useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

/**
 * Custom 360° 4-View Character Avatar for LOSH built directly from the user's
 * 4 uploaded reference views (front, back, left, right) with transparent backgrounds.
 * Automatically switches view angle relative to the camera for crisp silhouette from every side.
 */
export function LoshCustomAvatar({ height = 1.82 }: { height?: number }) {
  const { camera } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  const [frontTex, backTex, leftTex, rightTex] = useLoader(THREE.TextureLoader, [
    getAssetPath("/images/losh/losh_front.png"),
    getAssetPath("/images/losh/losh_back.png"),
    getAssetPath("/images/losh/losh_left.png"),
    getAssetPath("/images/losh/losh_right.png"),
  ]);

  useMemo(() => {
    for (const t of [frontTex, backTex, leftTex, rightTex]) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
    }
  }, [frontTex, backTex, leftTex, rightTex]);

  const fwd = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const worldPos = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame(() => {
    if (!groupRef.current || !meshRef.current || !matRef.current) return;
    groupRef.current.getWorldPosition(worldPos);
    groupRef.current.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() < 0.0001) fwd.set(0, 0, 1);
    fwd.normalize();

    toCam.subVectors(camera.position, worldPos);
    toCam.y = 0;
    if (toCam.lengthSq() < 0.0001) toCam.set(0, 0, 1);
    toCam.normalize();

    right.crossVectors(up, fwd).normalize();
    const dotF = fwd.dot(toCam);
    const dotR = right.dot(toCam);

    // Choose exact matching orthographic view photo
    const nextTex =
      Math.abs(dotF) >= Math.abs(dotR)
        ? dotF >= 0
          ? frontTex
          : backTex
        : dotR >= 0
          ? rightTex
          : leftTex;

    if (matRef.current.map !== nextTex) {
      matRef.current.map = nextTex;
      matRef.current.needsUpdate = true;
    }

    // Face camera horizontally while keeping LOSH upright on Earth ground
    meshRef.current.lookAt(camera.position.x, worldPos.y + height * 0.5, camera.position.z);
  });

  const width = height * 0.34;

  return (
    <group ref={groupRef}>
      {/* Grounded contact shadow */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.38, 16]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <mesh ref={meshRef} position={[0, height * 0.5, 0]}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial
          ref={matRef}
          map={frontTex}
          transparent
          alphaTest={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
