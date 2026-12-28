"use client";

import React, { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { clone as cloneSkinned } from "three/examples/jsm/utils/SkeletonUtils.js";
import * as THREE from "three";
import { GlbModel } from "@/components/game/GlbModel";
import { getAssetPath } from "@/lib/assetPath";

export interface EarthStoryObjective {
  step: number;
  title: string;
  dialogue: string;
  speaker: string;
  pos: [number, number, number];
}

export const EARTH_STORY_OBJECTIVES: EarthStoryObjective[] = [
  {
    step: 1,
    title: "Meet LOSH at Love Park",
    speaker: "LOSH",
    dialogue: "Rex! The fountain plaza looks amazing today — ready to explore Earth City together?",
    pos: [0, 0, -18],
  },
  {
    step: 2,
    title: "Boardwalk Coffee & Promise",
    speaker: "Rex",
    dialogue: "Wherever the stars take us, Losh, we stay together. Let's head up the avenue!",
    pos: [32, 0, -24],
  },
  {
    step: 3,
    title: "Gravity Sprint Boulevard",
    speaker: "Rex",
    dialogue: "1G running down the palm avenue feels unreal — full speed toward the training gym!",
    pos: [-42, 0, -48],
  },
  {
    step: 4,
    title: "Party Plaza with Friends & Pups",
    speaker: "LOSH",
    dialogue: "Everyone came out to cheer you on, Rex! Now let's check the northern Research Park!",
    pos: [26, 0, 28],
  },
  {
    step: 5,
    title: "High-G Centrifuge Bay",
    speaker: "Rex",
    dialogue: "Passed 4.5G conditioning! Mission control cleared me to report to Dr. Mitu at Research Park.",
    pos: [-38, 0, 20],
  },
  {
    step: 6,
    title: "Arrive at Wildarion Research Park",
    speaker: "Dr. Mitu",
    dialogue: "Welcome, Rex & LOSH! Our medical & engineering team has prepared the spacecraft ahead!",
    pos: [0, 0, -108],
  },
  {
    step: 7,
    title: "Lady Doctors Bio-Check & Suit Seal",
    speaker: "Dr. Mitu",
    dialogue: "Dr. Priya, Dr. Elena & I verified your vitals and oxygen seals, Rex — you're cleared for the pad!",
    pos: [-14, 0, -128],
  },
  {
    step: 8,
    title: "Inspect Spacecraft & Earn Certificate",
    speaker: "WILDARION COMMAND",
    dialogue: "Earth Flight Certificate earned by Rex! Board Wildarion Crew Launch to begin your Moon mission!",
    pos: [0, 0, -144],
  },
];

function RexHumanController({
  isMoving,
  isSprinting,
  isJumping,
}: {
  isMoving: boolean;
  isSprinting: boolean;
  isJumping: boolean;
}) {
  const url = getAssetPath("/models/ec3_lp_man.glb");
  const { scene, animations } = useGLTF(url);
  const wrapperRef = useRef<THREE.Group>(null);
  const groundedRef = useRef(false);

  const cloned = useMemo(() => {
    const copy = cloneSkinned(scene) as THREE.Object3D;
    copy.traverse((obj) => {
      if (obj.name === "Sketchfab_model") {
        obj.position.y = 0;
      }
      if (obj.name === "ManArmature") {
        obj.rotation.x = 0;
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });
    return copy;
  }, [scene]);

  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const actionsRef = useRef<Record<string, THREE.AnimationAction>>({});
  const currentClipRef = useRef<string>("");

  useEffect(() => {
    groundedRef.current = false;
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    const map: Record<string, THREE.AnimationAction> = {};
    animations.forEach((clip) => {
      map[clip.name.toLowerCase()] = mixer.clipAction(clip);
    });
    actionsRef.current = map;

    const initialName = map["idle"] ? "idle" : Object.keys(map)[0];
    if (initialName && map[initialName]) {
      map[initialName].reset().play();
      currentClipRef.current = initialName;
    }

    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
      actionsRef.current = {};
      currentClipRef.current = "";
    };
  }, [cloned, animations]);

  useEffect(() => {
    const map = actionsRef.current;
    if (!Object.keys(map).length) return;
    const desired = isJumping
      ? map["run"]
        ? "run"
        : "walk"
      : isMoving
        ? isSprinting && map["run"]
          ? "run"
          : map["walk"]
            ? "walk"
            : "idle"
        : map["idle"]
          ? "idle"
          : Object.keys(map)[0];

    const nextAction = map[desired];
    if (!nextAction) return;
    nextAction.timeScale = isJumping ? 0.55 : isSprinting ? 1.18 : isMoving ? 1.05 : 1.0;

    if (currentClipRef.current !== desired) {
      const prevAction = map[currentClipRef.current];
      if (prevAction) prevAction.fadeOut(0.18);
      nextAction.reset().fadeIn(0.18).play();
      currentClipRef.current = desired;
    }
  }, [isMoving, isSprinting, isJumping]);

  useFrame((_, delta) => {
    if (mixerRef.current) {
      mixerRef.current.update(Math.min(delta, 0.05));
    }
    if (!groundedRef.current && wrapperRef.current) {
      wrapperRef.current.updateWorldMatrix(true, true);
      const box = new THREE.Box3().setFromObject(wrapperRef.current);
      if (Number.isFinite(box.min.y)) {
        wrapperRef.current.position.y -= box.min.y;
        groundedRef.current = true;
      }
    }
  });

  return (
    <group ref={wrapperRef} scale={1.55}>
      <primitive object={cloned} />
    </group>
  );
}

function LoshPartnerNpc({
  rexPosRef,
  rexRotYRef,
}: {
  rexPosRef: React.MutableRefObject<THREE.Vector3>;
  rexRotYRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(getAssetPath("/models/ec_losh_girl.glb"));
  const cloned = useMemo(() => scene.clone(true), [scene]);
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 8.0));
  const rotYRef = useRef(Math.PI);
  const stridePhase = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const rx = rexPosRef.current.x;
    const rz = rexPosRef.current.z;
    const rRot = rexRotYRef.current;

    // Follow 1.85m behind Rex smoothly
    const targetX = rx - Math.sin(rRot) * 1.85;
    const targetZ = rz - Math.cos(rRot) * 1.85;
    const dx = targetX - posRef.current.x;
    const dz = targetZ - posRef.current.z;
    const dist = Math.hypot(dx, dz);

    const isFollowing = dist > 0.22;
    if (isFollowing) {
      const moveSpeed = Math.min(13.2, Math.max(3.5, dist * 5.2));
      const step = Math.min(dist, moveSpeed * dt);
      posRef.current.x += (dx / dist) * step;
      posRef.current.z += (dz / dist) * step;

      const targetYaw = Math.atan2(dx, dz);
      let diff = targetYaw - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rotYRef.current += diff * (1 - Math.exp(-10 * dt));
    } else {
      let diff = rRot - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rotYRef.current += diff * (1 - Math.exp(-6 * dt));
    }

    if (rootRef.current) {
      rootRef.current.position.set(posRef.current.x, 0, posRef.current.z);
      rootRef.current.rotation.y = rotYRef.current;
    }

    if (bodyRef.current) {
      if (isFollowing) {
        const freq = dist > 3.0 ? 12.5 : 9.2;
        stridePhase.current += dt * freq;
        bodyRef.current.position.y = Math.abs(Math.sin(stridePhase.current)) * 0.06;
        bodyRef.current.rotation.z = Math.sin(stridePhase.current) * 0.05;
        bodyRef.current.rotation.x = 0.065;
      } else {
        const t = clock.getElapsedTime();
        bodyRef.current.position.y = Math.sin(t * 2.0) * 0.015;
        bodyRef.current.rotation.z *= 0.85;
        bodyRef.current.rotation.x *= 0.85;
      }
    }
  });

  return (
    <group ref={rootRef} position={[0, 0, 8.0]} rotation={[0, Math.PI, 0]}>
      <group ref={bodyRef}>
        <primitive object={cloned} />
      </group>
    </group>
  );
}

function MovingTrafficCar({
  file,
  axis,
  laneCoord,
  range,
  speed,
  phase = 0,
}: {
  file: string;
  axis: "x" | "z";
  laneCoord: number;
  range: number;
  speed: number;
  phase?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed + phase;
    const pos = Math.sin(t) * range;
    const dir = Math.cos(t) >= 0 ? 1 : -1;
    if (axis === "z") {
      ref.current.position.set(laneCoord, 0, pos - 40);
      ref.current.rotation.y = dir > 0 ? 0 : Math.PI;
    } else {
      ref.current.position.set(pos, 0, laneCoord);
      ref.current.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });
  return (
    <group ref={ref}>
      <Suspense fallback={null}>
        <GlbModel file={file} scale={1} />
      </Suspense>
    </group>
  );
}

function WalkingGlbNpc({
  file,
  startPos,
  patrolRadius = 0,
  speed = 1,
  rotY = 0,
}: {
  file: string;
  startPos: [number, number, number];
  patrolRadius?: number;
  speed?: number;
  rotY?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const { scene, animations } = useGLTF(getAssetPath(`/models/${file}`));
  const cloned = useMemo(() => cloneSkinned(scene) as THREE.Object3D, [scene]);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);

  useEffect(() => {
    if (!animations || animations.length === 0) return;
    const mixer = new THREE.AnimationMixer(cloned);
    mixerRef.current = mixer;
    const clip =
      (patrolRadius > 0
        ? animations.find((c) => /walk|run|anim|mixamo|base/i.test(c.name))
        : animations.find((c) => /idle/i.test(c.name))) ?? animations[0];
    mixer.clipAction(clip).play();
    return () => {
      mixer.stopAllAction();
      mixerRef.current = null;
    };
  }, [cloned, animations, patrolRadius]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (mixerRef.current) mixerRef.current.update(dt);
    if (!ref.current || patrolRadius <= 0) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(
      startPos[0] + Math.cos(t * 0.45) * patrolRadius,
      0,
      startPos[2] + Math.sin(t * 0.45) * patrolRadius
    );
    ref.current.rotation.y = -t * 0.45;
  });
  return (
    <group ref={ref} position={startPos} rotation={[0, rotY, 0]}>
      <primitive object={cloned} />
    </group>
  );
}

function PartyPup({ pos, speed }: { pos: [number, number, number]; speed: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime() * speed;
    ref.current.position.set(
      pos[0] + Math.sin(t) * 4.5,
      Math.abs(Math.sin(t * 5.2)) * 0.24,
      pos[2] + Math.cos(t * 0.7) * 3.5
    );
    ref.current.rotation.y = Math.atan2(Math.cos(t) * 4.5, -Math.sin(t * 0.7) * 2.45);
  });
  return (
    <group ref={ref} position={pos}>
      <Suspense fallback={null}>
        <GlbModel file="ec_puppy.glb" scale={1} />
      </Suspense>
    </group>
  );
}

function EarthCityWorld({
  touchMove,
  touchJump,
  activeStep,
  onPosUpdate,
  onReachObjective,
}: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  activeStep: number;
  onPosUpdate: (x: number, z: number) => void;
  onReachObjective: (step: number) => void;
}) {
  const { camera } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const playerRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(0, 0, 6));
  const velYRef = useRef(0);
  const rotYRef = useRef(Math.PI);
  const syncRef = useRef(0);
  const beaconRef = useRef<THREE.Mesh>(null);
  const camYaw = useRef(0);
  const camPitch = useRef(0.32);
  const targetZoom = useRef(8.6);
  const currentZoom = useRef(8.6);
  const isDragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });
  const pinchDist = useRef<number | null>(null);
  const isMovingRef = useRef(false);
  const isSprintingRef = useRef(false);
  const isJumpingRef = useRef(false);
  const [animMoving, setAnimMoving] = React.useState(false);
  const [animSprinting, setAnimSprinting] = React.useState(false);
  const [animJumping, setAnimJumping] = React.useState(false);
  const pinchStartZoom = useRef(8.6);

  const grassTex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#2d5a27";
      ctx.fillRect(0, 0, 256, 256);
      const shades = ["#387030", "#22471d", "#45823b", "#4e8f42", "#1e3d19"];
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = shades[i % shades.length];
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        ctx.fillRect(x, y, 2, 5);
      }
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(44, 44);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);

  const palms = useMemo<[number, number][]>(
    () => [
      [-10, -10], [10, -10], [-10, 8], [10, 8],
      [-20, -28], [20, -28], [-22, 22], [22, 24],
      [-14, -38], [14, -38],
    ],
    []
  );

  useEffect(() => {
    const down = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = true; };
    const up = (e: KeyboardEvent) => { keys.current[e.key.toLowerCase()] = false; };
    const onPointerDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement)?.tagName === "CANVAS" && e.button === 0) {
        isDragging.current = true;
        lastMouse.current = { x: e.clientX, y: e.clientY };
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      camYaw.current -= dx * 0.0075;
      camPitch.current = THREE.MathUtils.clamp(camPitch.current + dy * 0.0055, 0.08, 1.05);
    };
    const onPointerUp = () => { isDragging.current = false; };
    const onWheel = (e: WheelEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
      e.preventDefault();
      targetZoom.current = THREE.MathUtils.clamp(targetZoom.current + e.deltaY * 0.012, 4.2, 20.0);
    };
    const onTouchStart = (e: TouchEvent) => {
      if ((e.target as HTMLElement)?.tagName !== "CANVAS") return;
      if (e.touches.length === 2) {
        pinchDist.current = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        pinchStartZoom.current = targetZoom.current;
        isDragging.current = false;
      } else if (e.touches.length === 1) {
        isDragging.current = true;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && pinchDist.current) {
        e.preventDefault();
        const cur = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
        if (cur > 8) targetZoom.current = THREE.MathUtils.clamp(pinchStartZoom.current * (pinchDist.current / cur), 4.2, 20.0);
      } else if (e.touches.length === 1 && isDragging.current) {
        const dx = e.touches[0].clientX - lastMouse.current.x;
        const dy = e.touches[0].clientY - lastMouse.current.y;
        lastMouse.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        camYaw.current -= dx * 0.008;
        camPitch.current = THREE.MathUtils.clamp(camPitch.current + dy * 0.0055, 0.08, 1.05);
      }
    };
    const onTouchEnd = () => { isDragging.current = false; pinchDist.current = null; };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, []);

  const objective = EARTH_STORY_OBJECTIVES[Math.min(activeStep - 1, EARTH_STORY_OBJECTIVES.length - 1)];

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const k = keys.current;
    let mx = touchMove.x;
    let mz = touchMove.z;
    if (k["w"] || k["arrowup"]) mz -= 1;
    if (k["s"] || k["arrowdown"]) mz += 1;
    if (k["a"] || k["arrowleft"]) mx -= 1;
    if (k["d"] || k["arrowright"]) mx += 1;

    const moving = Math.abs(mx) > 0.05 || Math.abs(mz) > 0.05;
    const sprinting = Boolean(k["shift"]);
    if (moving !== isMovingRef.current) {
      isMovingRef.current = moving;
      setAnimMoving(moving);
    }
    if (sprinting !== isSprintingRef.current) {
      isSprintingRef.current = sprinting;
      setAnimSprinting(sprinting);
    }
    const speed = sprinting ? 13.5 : 8.5;
    if (moving) {
      const v = new THREE.Vector3(mx, 0, mz).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), camYaw.current);
      posRef.current.x = THREE.MathUtils.clamp(posRef.current.x + v.x * speed * dt, -205, 205);
      posRef.current.z = THREE.MathUtils.clamp(posRef.current.z + v.z * speed * dt, -220, 115);
      const targetRot = Math.atan2(v.x, v.z);
      let diff = targetRot - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rotYRef.current += diff * (1 - Math.exp(-14 * dt));
    }

    // TRUE EARTH 1G GRAVITY (grounded walking/running & crisp jump — NO floating!)
    if ((k[" "] || touchJump) && posRef.current.y <= 0.02) {
      velYRef.current = 5.6;
    }
    if (posRef.current.y > 0 || velYRef.current > 0) {
      velYRef.current -= 16.5 * dt;
      posRef.current.y = Math.max(0, posRef.current.y + velYRef.current * dt);
      if (posRef.current.y === 0 && velYRef.current < 0) velYRef.current = 0;
    }
    const jumpingNow = posRef.current.y > 0.06;
    if (jumpingNow !== isJumpingRef.current) {
      isJumpingRef.current = jumpingNow;
      setAnimJumping(jumpingNow);
    }

    if (playerRef.current) {
      playerRef.current.position.copy(posRef.current);
      playerRef.current.rotation.y = rotYRef.current;
    }

    currentZoom.current += (targetZoom.current - currentZoom.current) * (1 - Math.exp(-9 * dt));
    const horiz = Math.cos(camPitch.current) * currentZoom.current;
    const desired = new THREE.Vector3(
      posRef.current.x + Math.sin(camYaw.current) * horiz,
      posRef.current.y + Math.sin(camPitch.current) * currentZoom.current + 1.4,
      posRef.current.z + Math.cos(camYaw.current) * horiz
    );
    camera.position.lerp(desired, 1 - Math.exp(-8 * dt));
    camera.lookAt(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);

    if (beaconRef.current) {
      beaconRef.current.rotation.y += dt * 1.9;
      beaconRef.current.position.y = 3.2 + Math.sin(performance.now() * 0.004) * 0.35;
    }

    if (objective && Math.hypot(posRef.current.x - objective.pos[0], posRef.current.z - objective.pos[2]) < 4.5) {
      onReachObjective(objective.step);
    }

    syncRef.current += dt;
    if (syncRef.current > 0.2) {
      syncRef.current = 0;
      onPosUpdate(posRef.current.x, posRef.current.z);
    }
  });

  return (
    <group>
      {/* Bright Daylight Golden-Hour Earth Sky */}
      <color attach="background" args={["#38bdf8"]} />
      <fog attach="fog" args={["#bae6fd", 95, 240]} />
      <ambientLight intensity={0.78} color="#fef3c7" />
      <directionalLight position={[45, 65, 35]} intensity={2.0} color="#fff7ed" castShadow />

      {/* Lush Textured PBR Grass Lawn (520m x 520m Expanded Earth City!) + Paved District Boulevards */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[520, 520]} />
        <meshStandardMaterial map={grassTex} roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.02, -55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 340]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, -18]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[280, 12]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>
      {/* East Commercial & West Civic Outer Ring Roads */}
      <mesh position={[68, 0.02, -24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 180]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      <mesh position={[-68, 0.02, -24]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 180]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* Real Sketchfab Stylized Love Park Fountain + Glowing Heart Arch */}
      <group position={[0, 0, -18]}>
        <Suspense fallback={null}><GlbModel file="ec_fountain.glb" scale={1} /></Suspense>
        <mesh position={[0, 3.6, 0]}>
          <torusGeometry args={[1.05, 0.14, 12, 24]} />
          <meshStandardMaterial color="#f43f5e" emissive="#f43f5e" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Real Sketchfab Futuristic City Skylines */}
      <group position={[-36, 0, -14]} rotation={[0, 0.6, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_city_pack.glb" scale={1} /></Suspense>
      </group>
      <group position={[36, 0, -24]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_metropolis.glb" scale={1} /></Suspense>
      </group>
      <group position={[36, 0, 16]}>
        <Suspense fallback={null}><GlbModel file="ec_shiny_bldg.glb" scale={1} /></Suspense>
      </group>
      <group position={[-36, 0, 18]} rotation={[0, Math.PI, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_shiny_bldg.glb" scale={1} /></Suspense>
      </group>

      {/* Wildarion Research Park Entry Gate (far north at z=-108) */}
      <group position={[0, 0, -108]}>
        <mesh position={[-5, 4, 0]}>
          <boxGeometry args={[1.2, 8, 1.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[5, 4, 0]}>
          <boxGeometry args={[1.2, 8, 1.2]} />
          <meshStandardMaterial color="#cbd5e1" metalness={0.7} />
        </mesh>
        <mesh position={[0, 8, 0]}>
          <boxGeometry args={[12, 1.2, 1.4]} />
          <meshStandardMaterial color="#facc15" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>
      </group>

      {/* Coconut Palms & Bamboo Bushes */}
      {palms.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]} rotation={[0, i * 0.9, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_palm_tree.glb" scale={1} /></Suspense>
        </group>
      ))}
      {[[-14, -22], [14, -22], [-18, 4], [18, 4]].map(([x, z], i) => (
        <group key={`bm_${i}`} position={[x, 0, z]}>
          <Suspense fallback={null}><GlbModel file="ec_bamboo.glb" scale={1} /></Suspense>
        </group>
      ))}

      {/* Futuristic Sci-Fi Cars, Park Benches & Solar LED Street Lights */}
      <group position={[-8.5, 0, -6]} rotation={[0, 0.25, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_scifi_car.glb" scale={1} /></Suspense>
      </group>
      <group position={[9.5, 0, -24]} rotation={[0, -1.5, 0]}>
        <Suspense fallback={null}><GlbModel file="ec_scifi_car.glb" scale={1} /></Suspense>
      </group>
      {[[-7, -14], [7, -14]].map(([x, z], i) => (
        <group key={`b_${i}`} position={[x, 0, z]} rotation={[0, i === 0 ? 1.57 : -1.57, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_bench.glb" scale={1} /></Suspense>
        </group>
      ))}
      {[[-6.5, -2], [6.5, -2], [-6.5, -30], [6.5, -30]].map(([x, z], i) => (
        <group key={`l_${i}`} position={[x, 0, z]} rotation={[0, i % 2 === 0 ? 0 : Math.PI, 0]}>
          <Suspense fallback={null}><GlbModel file="ec_street_light.glb" scale={1} /></Suspense>
        </group>
      ))}

      {/* Main Playable Protagonist: REX (Rigged Skeletal Idle/Walk/Run Humanoid) */}
      <group ref={playerRef} position={[0, 0, 6]}>
        <Suspense fallback={null}>
          <RexHumanController isMoving={animMoving} isSprinting={animSprinting} isJumping={animJumping} />
        </Suspense>
      </group>

      {/* Supporting Co-Lead Partner: LOSH smoothly following behind Rex + Walking City Citizens */}
      <LoshPartnerNpc rexPosRef={posRef} rexRotYRef={rotYRef} />
      <MovingTrafficCar file="ec3_taxi.glb" axis="z" laneCoord={4.2} range={55} speed={0.28} phase={0} />
      <MovingTrafficCar file="ec4_tesla.glb" axis="x" laneCoord={-15.5} range={75} speed={0.22} phase={1.4} />
      <MovingTrafficCar file="ec_scifi_car.glb" axis="z" laneCoord={-4.2} range={52} speed={0.24} phase={2.8} />
      <WalkingGlbNpc file="ec4_jane_walk.glb" startPos={[-12, 0, -8]} patrolRadius={5} speed={1.0} />
      <WalkingGlbNpc file="ec3_couple_walk.glb" startPos={[14, 0, 6]} patrolRadius={6} speed={0.95} />
      <WalkingGlbNpc file="ec3_chibi_walk.glb" startPos={[18, 0, -24]} patrolRadius={4.5} speed={1.15} />

      {/* Batch 8 Earth City Expansion: Villa, Shopping Center, Gas Station, Tesla, Cafe Tables, Maple Trees & Flower Bushes */}
      <group position={[-48, 0, -64]}><Suspense fallback={null}><GlbModel file="ec4_villa.glb" scale={1} /></Suspense></group>
      <group position={[54, 0, -56]}><Suspense fallback={null}><GlbModel file="ec4_shopping_center.glb" scale={1} /></Suspense></group>
      <group position={[-52, 0, 38]}><Suspense fallback={null}><GlbModel file="ec4_gas_station.glb" scale={1} /></Suspense></group>
      <group position={[6.5, 0, -6]}><Suspense fallback={null}><GlbModel file="ec4_tesla.glb" scale={1} /></Suspense></group>
      <group position={[22, 0, -8]}><Suspense fallback={null}><GlbModel file="ec4_cafe_table.glb" scale={1} /></Suspense></group>
      <group position={[24, 0, -8]}><Suspense fallback={null}><GlbModel file="ec4_cafe_table.glb" scale={1} /></Suspense></group>
      {[[-16, -42], [16, -42], [-28, 12], [28, 12]].map(([x, z], i) => (
        <group key={`mp_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec4_maple_tree.glb" scale={1} /></Suspense></group>
      ))}
      {[[-8, -18], [8, -18], [-8, -26], [8, -26]].map(([x, z], i) => (
        <group key={`fb_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec4_flower_bushes.glb" scale={1} /></Suspense></group>
      ))}
      {[[-9, -62], [9, -62], [-9, -86], [9, -86]].map(([x, z], i) => (
        <group key={`vl_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec4_victorian_lamp.glb" scale={1} /></Suspense></group>
      ))}

      {/* Wildarion Research Park & Hidden Spacecraft Launch Complex (far north at z=-145 — revealed on travel!) */}
      <group position={[0, 0, -145]}>
        <Suspense fallback={null}><GlbModel file="ws_falcon9_pad.glb" scale={0.9} /></Suspense>
        <group position={[12, 0, 8]} rotation={[0, -0.5, 0]}>
          <Suspense fallback={null}><GlbModel file="ws_space_capsule.glb" scale={1.1} /></Suspense>
        </group>
        {/* Dr. Mitu (distinct Female Scientist lead) & Lady Doctors Team inspecting the spacecraft */}
        <WalkingGlbNpc file="ec5_dr_mitu_sci.glb" startPos={[-4, 0, 16]} rotY={0.4} />
        <WalkingGlbNpc file="ec5_dr_scp.glb" startPos={[5, 0, 18]} rotY={-0.4} />
        <WalkingGlbNpc file="ec4_dr_elena.glb" startPos={[-10, 0, 14]} rotY={0.8} />
        <WalkingGlbNpc file="ec4_dr_mitu.glb" startPos={[9, 0, 13]} rotY={-0.7} />
      </group>

      {/* Batch 9 (16 More CC BY 4.0 Earth City GLBs): Ferris Wheel, Waterfall, Clock Tower, Museum, Fire Station, School, Tram & Vehicles */}
      <group position={[68, 0, 26]}><Suspense fallback={null}><GlbModel file="ec5_ferris_wheel.glb" scale={1} /></Suspense></group>
      <group position={[-68, 0, -18]}><Suspense fallback={null}><GlbModel file="ec5_waterfall.glb" scale={1} /></Suspense></group>
      <group position={[24, 0, -52]}><Suspense fallback={null}><GlbModel file="ec5_clock_tower.glb" scale={1} /></Suspense></group>
      <group position={[-64, 0, -84]}><Suspense fallback={null}><GlbModel file="ec5_museum.glb" scale={1} /></Suspense></group>
      <group position={[62, 0, -82]}><Suspense fallback={null}><GlbModel file="ec5_fire_station.glb" scale={1} /></Suspense></group>
      <group position={[-62, 0, 56]}><Suspense fallback={null}><GlbModel file="ec5_school.glb" scale={1} /></Suspense></group>
      <group position={[4, 0.04, -56]}><Suspense fallback={null}><GlbModel file="ec5_tram.glb" scale={1} /></Suspense></group>
      <group position={[0, 0, -72]}><Suspense fallback={null}><GlbModel file="ec5_footbridge.glb" scale={1} /></Suspense></group>
      <group position={[-5.2, 0, -28]}><Suspense fallback={null}><GlbModel file="ec5_convertible.glb" scale={1} /></Suspense></group>
      <group position={[34, 0, 16]}><Suspense fallback={null}><GlbModel file="ec5_motorhome.glb" scale={1} /></Suspense></group>
      <group position={[12, 0, 4]}><Suspense fallback={null}><GlbModel file="ec5_scooter.glb" scale={1} /></Suspense></group>
      <group position={[-36, 0, -2]}><Suspense fallback={null}><GlbModel file="ec5_ambulance.glb" scale={1} /></Suspense></group>
      {[[-16, -16], [16, -16], [-24, -64], [24, -64]].map(([x, z], i) => (
        <group key={`ch_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec5_cherry_tree.glb" scale={1} /></Suspense></group>
      ))}
      {[[-34, 28], [34, -36]].map(([x, z], i) => (
        <group key={`p2_${i}`} position={[x, 0, z]}><Suspense fallback={null}><GlbModel file="ec5_palm_2.glb" scale={1} /></Suspense></group>
      ))}

      {/* Party Pups & Cat running around the plaza */}
      <PartyPup pos={[4, 0, -12]} speed={1.4} />
      <PartyPup pos={[-6, 0, 12]} speed={1.25} />
      <PartyPup pos={[18, 0, 18]} speed={1.55} />
      <WalkingGlbNpc file="ec2_city_girl_3.glb" startPos={[-14, 0, -20]} patrolRadius={4.2} speed={1.05} />
      <WalkingGlbNpc file="ec2_craftsman.glb" startPos={[14, 0, -28]} patrolRadius={3.5} speed={0.85} />
      <group position={[-3.5, 0, -14]} rotation={[0, 0.6, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_cat.glb" scale={1} /></Suspense>
      </group>

      {/* Batch 6 Earth City Shops, Training Gym, Vehicles & Spaceport Props */}
      <group position={[26, 0, -10]} rotation={[0, -0.9, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_coffee_shop.glb" scale={1} /></Suspense>
      </group>
      <group position={[20, 0, 16]} rotation={[0, -0.5, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_food_cart.glb" scale={1} /></Suspense>
      </group>
      <group position={[-32, 0, 10]} rotation={[0, 0.7, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_treadmill.glb" scale={1} /></Suspense>
      </group>
      <group position={[-28, 0, 12]} rotation={[0, 0.7, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_scifi_console.glb" scale={1} /></Suspense>
      </group>
      <group position={[4.8, 0, 8]} rotation={[0, 0, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_sports_car.glb" scale={1} /></Suspense>
      </group>
      <group position={[-4.8, 0, 4]} rotation={[0, 0.35, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_motorcycle.glb" scale={1} /></Suspense>
      </group>
      <group position={[-5.2, 0, -24]} rotation={[0, 1.57, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_city_bus.glb" scale={1} /></Suspense>
      </group>
      <group position={[14, 0, -44]} rotation={[0, -0.6, 0]}>
        <Suspense fallback={null}><GlbModel file="ec2_radar_dish.glb" scale={1} /></Suspense>
      </group>
      <group position={[-15, 0, -44]}>
        <Suspense fallback={null}><GlbModel file="ec2_helipad.glb" scale={1} /></Suspense>
      </group>

      {/* Batch 7 (28 Verified CC BY 4.0 GLBs): Realtime Grass, HD Roads, Houses, Shops, Vehicles, NPCs & Pets */}
      {/* Realtime Grass Patches across Earth Park */}
      {[[-16, -8], [16, -8], [-20, 12], [20, 12], [-28, -32], [28, -32]].map(([x, z], i) => (
        <group key={`gr_${i}`} position={[x, 0, z]}>
          <Suspense fallback={null}><GlbModel file="ec3_grass.glb" scale={1} /></Suspense>
        </group>
      ))}
      {/* HD Road & American Road Strips */}
      {[[-2, 0, -6], [-2, 0, -28], [-2, 0, 16]].map(([x, y, z], i) => (
        <group key={`rd_${i}`} position={[x, y + 0.04, z]}>
          <Suspense fallback={null}><GlbModel file="ec3_road_hd.glb" scale={1} /></Suspense>
        </group>
      ))}
      <group position={[22, 0.04, -18]} rotation={[0, 1.57, 0]}>
        <Suspense fallback={null}><GlbModel file="ec3_american_road.glb" scale={1} /></Suspense>
      </group>
      <group position={[-22, 0.04, -18]} rotation={[0, 1.57, 0]}>
        <Suspense fallback={null}><GlbModel file="ec3_american_road.glb" scale={1} /></Suspense>
      </group>

      {/* Earth City Buildings, Hospital, Apartments & Autumn Villa */}
      <group position={[-26, 0, -36]}><Suspense fallback={null}><GlbModel file="ec3_autumn_house.glb" scale={1} /></Suspense></group>
      <group position={[42, 0, -6]}><Suspense fallback={null}><GlbModel file="ec3_city_bldgs.glb" scale={1} /></Suspense></group>
      <group position={[-42, 0, -4]}><Suspense fallback={null}><GlbModel file="ec3_hospital.glb" scale={1} /></Suspense></group>
      <group position={[28, 0, 30]}><Suspense fallback={null}><GlbModel file="ec3_apartments.glb" scale={1} /></Suspense></group>

      {/* Park Nature, Playground, Flower Beds & Plaza Statue (placed cleanly on park lawn) */}
      <group position={[18, 0, -36]}><Suspense fallback={null}><GlbModel file="ec3_tree.glb" scale={1} /></Suspense></group>
      <group position={[-18, 0, 28]}><Suspense fallback={null}><GlbModel file="ec3_playground.glb" scale={1} /></Suspense></group>
      <group position={[10.5, 0, -14]}><Suspense fallback={null}><GlbModel file="ec3_flower_bed.glb" scale={1} /></Suspense></group>
      <group position={[-10.5, 0, -14]}><Suspense fallback={null}><GlbModel file="ec3_flower_bed.glb" scale={1} /></Suspense></group>
      <group position={[-12, 0, -18]}><Suspense fallback={null}><GlbModel file="ec3_statue.glb" scale={1} /></Suspense></group>

      {/* Street Vehicles, Bicycle, Helicopter & Airplane */}
      <group position={[4.5, 0, -2]}><Suspense fallback={null}><GlbModel file="ec3_car_neg.glb" scale={1} /></Suspense></group>
      <group position={[-4.5, 0, -32]}><Suspense fallback={null}><GlbModel file="ec3_car_sw.glb" scale={1} /></Suspense></group>
      <group position={[12, 0, -20]} rotation={[0, 1.57, 0]}><Suspense fallback={null}><GlbModel file="ec3_taxi.glb" scale={1} /></Suspense></group>
      <group position={[-15, 0, -20]} rotation={[0, -1.57, 0]}><Suspense fallback={null}><GlbModel file="ec3_cop_car.glb" scale={1} /></Suspense></group>
      <group position={[7.5, 0, 2]}><Suspense fallback={null}><GlbModel file="ec3_bicycle.glb" scale={1} /></Suspense></group>
      <group position={[-15, 0.3, -44]}><Suspense fallback={null}><GlbModel file="ec3_helicopter.glb" scale={1} /></Suspense></group>
      <group position={[16, 18, -32]} rotation={[0, -0.6, 0.1]}><Suspense fallback={null}><GlbModel file="ec3_plane.glb" scale={1} /></Suspense></group>

      {/* Restaurants, Ice Cream, Hot Dog, Billboards & Street Props */}
      <group position={[-22, 0, 18]}><Suspense fallback={null}><GlbModel file="ec3_fast_food.glb" scale={1} /></Suspense></group>
      <group position={[10, 0, 12]}><Suspense fallback={null}><GlbModel file="ec3_ice_cream.glb" scale={1} /></Suspense></group>
      <group position={[-10, 0, 12]}><Suspense fallback={null}><GlbModel file="ec3_hot_dog.glb" scale={1} /></Suspense></group>
      <group position={[14, 0, -2]}><Suspense fallback={null}><GlbModel file="ec3_billboard.glb" scale={1} /></Suspense></group>
      <group position={[-14, 0, -2]}><Suspense fallback={null}><GlbModel file="ec3_street_props.glb" scale={1} /></Suspense></group>

      {/* Walking Citizens & Pets */}
      <WalkingGlbNpc file="ec3_couple_walk.glb" startPos={[8, 0, -24]} patrolRadius={3.5} speed={0.8} />
      <WalkingGlbNpc file="ec3_chibi_walk.glb" startPos={[-10, 0, 4]} patrolRadius={4.0} speed={1.0} />
      <WalkingGlbNpc file="ec4_jane_walk.glb" startPos={[12, 0, 22]} patrolRadius={3.2} speed={0.9} />
      <WalkingGlbNpc file="ec3_kiwi_run.glb" startPos={[-8, 0, -26]} patrolRadius={3.0} speed={1.4} />
      <WalkingGlbNpc file="ec3_doggy.glb" startPos={[6, 0, 10]} patrolRadius={3.8} speed={1.3} />

      {/* Active Golden Story Objective Beacon */}
      {objective && (
        <group position={objective.pos}>
          <mesh ref={beaconRef} position={[0, 3.2, 0]}>
            <octahedronGeometry args={[0.75, 0]} />
            <meshStandardMaterial color="#facc15" emissive="#facc15" emissiveIntensity={1.6} />
          </mesh>
          <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[2.2, 2.7, 28]} />
            <meshBasicMaterial color="#facc15" side={THREE.DoubleSide} />
          </mesh>
        </group>
      )}
    </group>
  );
}

export default function EarthWorldScene(props: {
  touchMove: { x: number; z: number };
  touchJump: boolean;
  activeStep: number;
  onPosUpdate: (x: number, z: number) => void;
  onReachObjective: (step: number) => void;
}) {
  return (
    <Canvas shadows camera={{ position: [0, 4.2, 14.6], fov: 54, near: 0.2, far: 300 }} dpr={[1, 1.5]}>
      <EarthCityWorld {...props} />
    </Canvas>
  );
}
