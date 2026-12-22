"use client";

import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

function getModelUrl(file: string): string {
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/moon-paati")) {
    return `/moon-paati/models/${file}`;
  }
  return `/models/${file}`;
}

export function GlbModel({
  file,
  scale = 1,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
}: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
}) {
  const url = getModelUrl(file);
  const { scene } = useGLTF(url);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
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

  return (
    <primitive
      object={cloned}
      scale={scale}
      rotation={rotation}
      position={position}
    />
  );
}
