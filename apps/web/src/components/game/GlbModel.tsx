"use client";

import React, { useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";

function getModelUrl(file: string): string {
  return getAssetPath(`/models/${file}`);
}

export function GlbModel({
  file,
  scale = 1,
  rotation = [0, 0, 0],
  position = [0, 0, 0],
  castShadow = false,
}: {
  file: string;
  scale?: number;
  rotation?: [number, number, number];
  position?: [number, number, number];
  castShadow?: boolean;
}) {
  const url = getModelUrl(file);
  const { scene } = useGLTF(url);

  const cloned = useMemo(() => {
    const copy = scene.clone(true);
    copy.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = castShadow;
        mesh.receiveShadow = false;
        if (mesh.material && !Array.isArray(mesh.material)) {
          const mat = mesh.material as THREE.MeshStandardMaterial;
          if ("envMapIntensity" in mat) {
            mat.envMapIntensity = 1.15;
          }
        }
      }
    });
    return copy;
  }, [scene, castShadow]);

  return (
    <primitive
      object={cloned}
      scale={scale}
      rotation={rotation}
      position={position}
    />
  );
}
