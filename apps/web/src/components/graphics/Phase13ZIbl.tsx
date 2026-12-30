"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * PHASE 13Z — Zero-Download Procedural IBL (PMREMGenerator + RoomEnvironment)
 * Built natively into three@0.170.0; delivers crisp metallic/glass reflections
 * across cars, HQ architecture, spacecraft, and lunar hardware with zero HDR download.
 */
export function Phase13ZIbl({
  intensity = 0.85,
  exposure = 1.04,
}: {
  intensity?: number;
  exposure?: number;
}) {
  const { gl, scene } = useThree();

  useEffect(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = exposure;

    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.04);

    const prevEnv = scene.environment;
    const prevIntensity = scene.environmentIntensity;
    scene.environment = rt.texture;
    scene.environmentIntensity = intensity;

    return () => {
      scene.environment = prevEnv;
      scene.environmentIntensity = prevIntensity;
      rt.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity, exposure]);

  return null;
}
