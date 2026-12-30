"use client";

import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { getAssetPath } from "@/lib/assetPath";
import type { IntroPhase } from "@moon-paati/game-core";

const SUN_DIR = new THREE.Vector3(7.5, 2.2, 3.8).normalize();

const RIM_VERT = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vViewW;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewW = normalize(cameraPosition - wp.xyz);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

// NaN-safe ultra-restrained sunlit-limb atmospheric rim halo (silver-champagne hairline)
const RIM_FRAG = /* glsl */ `
  uniform vec3 uSunDir;
  uniform float uOpacity;
  varying vec3 vNormalW;
  varying vec3 vViewW;
  void main() {
    float ndv = clamp(dot(normalize(vNormalW), normalize(vViewW)), -1.0, 1.0);
    float fresnel = pow(max(1.0 - max(ndv, 0.0), 0.0), 4.6);
    float sunWrap = smoothstep(-0.25, 0.65, dot(normalize(vNormalW), normalize(uSunDir)));
    float alpha = fresnel * sunWrap * uOpacity;
    vec3 col = mix(vec3(0.76, 0.80, 0.88), vec3(0.92, 0.84, 0.68), 0.28);
    gl_FragColor = vec4(col * alpha, alpha);
  }
`;

function buildRoughnessFromAlbedo(img: HTMLImageElement): THREE.CanvasTexture | null {
  try {
    const w = Math.min(512, img.naturalWidth || 512);
    const h = Math.min(256, img.naturalHeight || 256);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h);
    const px = data.data;
    // Maria (darker basalt) slightly smoother (~0.80), highlands powdery matte (~0.97)
    for (let i = 0; i < px.length; i += 4) {
      const lum = (px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114) / 255;
      const rough = Math.round((0.8 + lum * 0.17) * 255);
      px[i] = rough;
      px[i + 1] = rough;
      px[i + 2] = rough;
      px[i + 3] = 255;
    }
    ctx.putImageData(data, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return tex;
  } catch {
    return null;
  }
}

function easeOutCubic(x: number): number {
  const c = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - c, 3);
}

function MoonActor({
  phase,
  elapsedRef,
  reducedMotion,
  pointerRef,
  isCompact,
  onReady,
}: {
  phase: IntroPhase;
  elapsedRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  isCompact: boolean;
  onReady: () => void;
}) {
  const moonGroupRef = useRef<THREE.Group>(null);
  const moonMeshRef = useRef<THREE.Mesh>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const rimMatRef = useRef<THREE.ShaderMaterial>(null);
  const notifiedRef = useRef(false);
  const { camera, size } = useThree();

  // Reusable textures with explicit disposal
  const [maps, setMaps] = React.useState<{
    color: THREE.Texture | null;
    normal: THREE.Texture | null;
    rough: THREE.CanvasTexture | null;
    settled: boolean;
  }>({ color: null, normal: null, rough: null, settled: false });

  useEffect(() => {
    let alive = true;
    const loader = new THREE.TextureLoader();
    let loadedCount = 0;
    let colorTex: THREE.Texture | null = null;
    let normalTex: THREE.Texture | null = null;
    let roughTex: THREE.CanvasTexture | null = null;

    const finalizeIfReady = () => {
      loadedCount += 1;
      if (!alive || loadedCount < 2) return;
      setMaps({ color: colorTex, normal: normalTex, rough: roughTex, settled: true });
    };

    loader.load(
      getAssetPath("/images/user_moon_surface.jpg"),
      (tex) => {
        if (!alive) { tex.dispose(); return; }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = isCompact ? 2 : 8;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        colorTex = tex;
        roughTex = buildRoughnessFromAlbedo(tex.image as HTMLImageElement);
        finalizeIfReady();
      },
      undefined,
      () => finalizeIfReady()
    );

    loader.load(
      getAssetPath("/images/user_moon_normal.jpg"),
      (tex) => {
        if (!alive) { tex.dispose(); return; }
        tex.colorSpace = THREE.NoColorSpace;
        tex.anisotropy = isCompact ? 2 : 8;
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.needsUpdate = true;
        normalTex = tex;
        finalizeIfReady();
      },
      undefined,
      () => finalizeIfReady()
    );

    return () => {
      alive = false;
      colorTex?.dispose();
      normalTex?.dispose();
      roughTex?.dispose();
    };
  }, [isCompact]);

  // Subtle distant pinpoint depth field (minimal, luxury — no starfield clutter)
  const starGeo = useMemo(() => {
    const count = isCompact ? 38 : 64;
    const pos = new Float32Array(count * 3);
    let s = 20261301;
    const rand = () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 18 + rand() * 14;
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 4;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [isCompact]);

  const moonGeo = useMemo(
    () => new THREE.SphereGeometry(2.05, isCompact ? 48 : 88, isCompact ? 48 : 88),
    [isCompact]
  );
  const rimGeo = useMemo(
    () => new THREE.SphereGeometry(2.095, isCompact ? 40 : 64, isCompact ? 40 : 64),
    [isCompact]
  );
  const rimUniforms = useMemo(
    () => ({
      uSunDir: { value: SUN_DIR.clone() },
      uOpacity: { value: 0.0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      starGeo.dispose();
      moonGeo.dispose();
      rimGeo.dispose();
    };
  }, [starGeo, moonGeo, rimGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = elapsedRef.current;

    if (!notifiedRef.current && maps.settled) {
      notifiedRef.current = true;
      onReady();
    }

    const aspect = size.width / Math.max(1, size.height);
    const isPortrait = aspect < 0.85;
    const isShortLandscape = size.height < 480 && aspect > 1.4;
    const isTablet = isPortrait && size.width >= 640;
    const baseDist = isTablet ? 10.6 : isPortrait ? 13.6 : isShortLandscape ? 8.6 : 8.55;

    // Choreographed orbital entrance and centered framing (snaps cleanly if skipped or reducedMotion)
    const settledView = reducedMotion || phase === "ready" || phase === "loading";
    const revealP = settledView ? 1 : easeOutCubic((t - 3.6) / 3.4);
    const titleP = settledView ? 1 : easeOutCubic((t - 6.8) / 2.2);
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;

    const targetCamX = (1 - revealP) * 1.15 + px * 0.2;
    const targetCamY = (1 - revealP) * 0.28 + py * 0.12;
    const targetCamZ = baseDist + (1 - revealP) * 2.2 + titleP * 0.45;

    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * (settledView ? 6.0 : 3.0));
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * (settledView ? 6.0 : 3.0));
    camera.position.z += (targetCamZ - camera.position.z) * Math.min(1, dt * (settledView ? 6.0 : 3.0));
    camera.lookAt(0, isPortrait ? 0.08 : 0.0, 0);

    if (moonGroupRef.current) {
      const targetPosX = (1 - revealP) * 0.85;
      const targetPosY = isPortrait ? 0.15 : isShortLandscape ? 0.02 : titleP * 0.05;
      moonGroupRef.current.position.x += (targetPosX - moonGroupRef.current.position.x) * Math.min(1, dt * (settledView ? 6.0 : 2.6));
      moonGroupRef.current.position.y += (targetPosY - moonGroupRef.current.position.y) * Math.min(1, dt * (settledView ? 6.0 : 2.6));
      moonGroupRef.current.rotation.z = THREE.MathUtils.lerp(moonGroupRef.current.rotation.z, 0.16 + px * 0.03, dt * 2.0);
    }

    if (moonMeshRef.current) {
      const rotSpeed = reducedMotion ? 0.008 : phase === "moon" ? 0.075 : 0.042;
      moonMeshRef.current.rotation.y += rotSpeed * dt;
    }

    // Precision sunlight rake: dark silhouette during studio beat -> dramatic terminator during moon reveal
    const sunFade =
      reducedMotion || phase === "ready" || phase === "loading"
        ? 1.0
        : t < 3.4
          ? 0.04
          : easeOutCubic((t - 3.4) / 2.6);
    if (sunLightRef.current) {
      sunLightRef.current.intensity = 3.2 * sunFade;
      const rakeAngle = reducedMotion ? 0.45 : THREE.MathUtils.lerp(-0.4, 0.48, revealP);
      const lx = Math.cos(rakeAngle) * 8.2;
      const lz = Math.sin(rakeAngle) * 6.0;
      sunLightRef.current.position.set(lx, 2.1, lz);
      if (rimMatRef.current) {
        rimMatRef.current.uniforms.uSunDir.value.set(lx, 2.1, lz).normalize();
        rimMatRef.current.uniforms.uOpacity.value = 0.24 * sunFade;
      }
    }
  });

  return (
    <group>
      <color attach="background" args={["#020305"]} />
      <ambientLight intensity={0.018} color="#94a3b8" />
      {/* Primary directional sunlight creating crisp lunar terminator */}
      <directionalLight
        ref={sunLightRef}
        position={[7.5, 2.2, 3.8]}
        intensity={0.2}
        color="#fffaf0"
      />
      {/* Whisper-soft cool earthshine bounce for shadowed limb relief */}
      <directionalLight position={[-6.5, -1.6, 2.0]} intensity={0.14} color="#8ba7cc" />

      <points geometry={starGeo}>
        <pointsMaterial
          color="#d8dee9"
          size={0.048}
          sizeAttenuation
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </points>

      <group ref={moonGroupRef} rotation={[0.08, -1.15, 0.16]}>
        <mesh ref={moonMeshRef} geometry={moonGeo}>
          <meshStandardMaterial
            key={maps.settled ? "moon-textured" : "moon-pending"}
            color="#e8e5df"
            map={maps.color ?? undefined}
            normalMap={maps.normal ?? undefined}
            normalScale={new THREE.Vector2(2.25, 2.25)}
            roughnessMap={maps.rough ?? undefined}
            roughness={maps.rough ? 1.0 : 0.95}
            metalness={0.01}
          />
        </mesh>
        <mesh geometry={rimGeo}>
          <shaderMaterial
            ref={rimMatRef}
            vertexShader={RIM_VERT}
            fragmentShader={RIM_FRAG}
            uniforms={rimUniforms}
            side={THREE.BackSide}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
    </group>
  );
}

export function IntroMoonScene({
  phase,
  elapsedRef,
  reducedMotion,
  isCompact,
  onReady,
}: {
  phase: IntroPhase;
  elapsedRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  isCompact: boolean;
  onReady: () => void;
}) {
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (typeof window === "undefined") return;
      pointerRef.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerRef.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const showMoonCanvas = phase === "moon" || phase === "title" || phase === "loading" || phase === "ready";

  return (
    <div
      className="fixed inset-0 z-0 transition-opacity duration-[1400ms] ease-out"
      style={{ opacity: showMoonCanvas ? 1 : 0.16 }}
      aria-hidden="true"
    >
      <Canvas
        dpr={isCompact ? [1, 1.35] : [1, 2]}
        camera={{ position: [1.15, 0.35, 8.85], fov: 38, near: 0.1, far: 100 }}
        gl={{
          antialias: !isCompact,
          powerPreference: "high-performance",
          alpha: false,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
        }}
      >
        <MoonActor
          phase={phase}
          elapsedRef={elapsedRef}
          reducedMotion={reducedMotion}
          pointerRef={pointerRef}
          isCompact={isCompact}
          onReady={onReady}
        />
      </Canvas>
    </div>
  );
}
