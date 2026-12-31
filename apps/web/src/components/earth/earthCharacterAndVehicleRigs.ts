import * as THREE from "three";

export interface HumanNormalizationResult {
  rotX: number;
  rotZ: number;
  scale: number;
  groundOffsetY: number;
  detectedAxis: "y" | "z" | "x" | "-y";
  hasSkeleton: boolean;
}

export interface ProceduralHumanLimbs {
  hips: THREE.Object3D | null;
  spine: THREE.Object3D | null;
  head: THREE.Object3D | null;
  leftArm: THREE.Object3D | null;
  rightArm: THREE.Object3D | null;
  leftLeg: THREE.Object3D | null;
  rightLeg: THREE.Object3D | null;
  baseRotations: Map<THREE.Object3D, THREE.Euler>;
}

/**
 * Inspects a cloned human GLTF object (after optional initial AnimationMixer tick)
 * and computes outer container rotation, uniform scale, and ground Y offset so EVERY
 * human GLB stands cleanly upright along +Y with feet resting on y = 0.
 */
export function computeHumanRigNormalization(
  root: THREE.Object3D,
  targetHeight = 1.7
): HumanNormalizationResult {
  root.updateWorldMatrix(true, true);

  let headObj: THREE.Object3D | null = null;
  const footObjs: THREE.Object3D[] = [];
  let hasSkinned = false;

  root.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      hasSkinned = true;
      obj.frustumCulled = false;
    }
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
    const name = obj.name || "";
    if (!headObj && /head(?!_end)|headtop/i.test(name)) {
      headObj = obj;
    } else if (!headObj && /head/i.test(name)) {
      headObj = obj;
    }
    if (/toe|foot/i.test(name)) {
      footObjs.push(obj);
    }
  });

  const wp = new THREE.Vector3();
  const rootWp = new THREE.Vector3();
  root.getWorldPosition(rootWp);

  let rotX = 0;
  let rotZ = 0;
  let detectedAxis: HumanNormalizationResult["detectedAxis"] = "y";
  let measuredHeight = 0;
  let minVertY = 0;

  if (headObj && footObjs.length > 0) {
    const headPos = (headObj as THREE.Object3D).getWorldPosition(new THREE.Vector3()).sub(rootWp);
    const avgFoot = new THREE.Vector3();
    for (const f of footObjs) {
      avgFoot.add(f.getWorldPosition(wp).sub(rootWp));
    }
    avgFoot.divideScalar(footObjs.length);

    const up = headPos.clone().sub(avgFoot);
    const ax = Math.abs(up.x);
    const ay = Math.abs(up.y);
    const az = Math.abs(up.z);

    if (az >= ay && az >= ax && az > 0.05) {
      detectedAxis = "z";
      rotX = up.z > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else if (ax > ay && ax > az && ax > 0.05) {
      detectedAxis = "x";
      rotZ = up.x > 0 ? Math.PI / 2 : -Math.PI / 2;
    } else if (ay > 0.05 && up.y < 0) {
      detectedAxis = "-y";
      rotX = Math.PI;
    }

    // Skull extends roughly 12% above head bone
    measuredHeight = up.length() * 1.12;
  } else {
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    if (size.z > size.y * 1.35 && size.z >= size.x) {
      detectedAxis = "z";
      rotX = -Math.PI / 2;
      measuredHeight = size.z;
    } else if (size.x > size.y * 1.35 && size.x > size.z) {
      detectedAxis = "x";
      rotZ = Math.PI / 2;
      measuredHeight = size.x;
    } else {
      measuredHeight = size.y;
    }
  }

  // Clamp scale defensively for tiny/giant Sketchfab exports
  const safeHeight = Number.isFinite(measuredHeight) && measuredHeight > 0.04 ? measuredHeight : targetHeight;
  const rawScale = targetHeight / safeHeight;
  const scale = THREE.MathUtils.clamp(rawScale, 0.25, 18.0);

  // Compute lowest Y AFTER applying the candidate rot + scale on a temporary parent
  const prevParent = root.parent;
  const probe = new THREE.Group();
  probe.rotation.set(rotX, 0, rotZ);
  probe.scale.setScalar(scale);
  probe.add(root);
  probe.updateMatrixWorld(true);

  if (footObjs.length > 0) {
    let lowest = Infinity;
    for (const f of footObjs) {
      f.getWorldPosition(wp);
      if (Number.isFinite(wp.y) && wp.y < lowest) lowest = wp.y;
    }
    minVertY = Number.isFinite(lowest) ? lowest : 0;
  } else {
    const postBox = new THREE.Box3().setFromObject(probe);
    minVertY = Number.isFinite(postBox.min.y) ? postBox.min.y : 0;
  }

  probe.remove(root);
  if (prevParent) prevParent.add(root);

  return {
    rotX,
    rotZ,
    scale,
    groundOffsetY: -minVertY,
    detectedAxis,
    hasSkeleton: hasSkinned || footObjs.length > 0,
  };
}

/**
 * Extracts semantic skeleton limbs for procedural walking / sitting / head-turn animations
 * when an imported GLB lacks embedded animation clips (e.g., craftsman, scientist, NPCs).
 */
export function collectProceduralHumanLimbs(root: THREE.Object3D): ProceduralHumanLimbs {
  const result: ProceduralHumanLimbs = {
    hips: null,
    spine: null,
    head: null,
    leftArm: null,
    rightArm: null,
    leftLeg: null,
    rightLeg: null,
    baseRotations: new Map(),
  };

  root.traverse((obj) => {
    const n = obj.name || "";
    if (!result.hips && /pelvis|hips|bip01_\d+$/i.test(n)) result.hips = obj;
    if (!result.spine && /spine1|spine_1|ribcage|spine/i.test(n)) result.spine = obj;
    if (!result.head && /head(?!_end|top)/i.test(n)) result.head = obj;
    if (!result.leftArm && /(_l_|left|l[\._])(upperarm|arm|shoulder)/i.test(n)) result.leftArm = obj;
    if (!result.rightArm && /(_r_|right|r[\._])(upperarm|arm|shoulder)/i.test(n)) result.rightArm = obj;
    if (!result.leftLeg && /(_l_|left|l[\._])(thigh|upleg|leg)/i.test(n)) result.leftLeg = obj;
    if (!result.rightLeg && /(_r_|right|r[\._])(thigh|upleg|leg)/i.test(n)) result.rightLeg = obj;
  });

  [result.hips, result.spine, result.head, result.leftArm, result.rightArm, result.leftLeg, result.rightLeg].forEach(
    (b) => {
      if (b) result.baseRotations.set(b, b.rotation.clone());
    }
  );
  return result;
}

export interface VehicleOrientationSpec {
  /** Y rotation (radians) needed so the GLB faces local +Z forward */
  forwardYawOffset: number;
  /** Target real-world length along +Z (meters) */
  targetLengthM: number;
  /** Width compression multiplier for disproportionately wide exports */
  widthFactor: number;
  /** Approximate wheel Z offsets [frontZ, rearZ] in normalized vehicle coordinates */
  wheelZ: [number, number];
  /** Half-track width from vehicle centerline to wheel center */
  wheelHalfWidth: number;
  /** Headlight X/Y/Z offsets relative to front bumper */
  headlightY: number;
}

export const VEHICLE_ORIENTATION_SPECS: Record<string, VehicleOrientationSpec> = {
  "ec3_taxi.glb": {
    forwardYawOffset: -Math.PI / 2,
    targetLengthM: 4.5,
    widthFactor: 1.0,
    wheelZ: [1.38, -1.36],
    wheelHalfWidth: 0.88,
    headlightY: 0.68,
  },
  "ec4_tesla.glb": {
    forwardYawOffset: -Math.PI / 2,
    targetLengthM: 4.65,
    widthFactor: 1.0,
    wheelZ: [1.44, -1.42],
    wheelHalfWidth: 0.94,
    headlightY: 0.64,
  },
  "ec2_city_bus.glb": {
    forwardYawOffset: -Math.PI / 2,
    targetLengthM: 9.8,
    widthFactor: 0.92,
    wheelZ: [3.1, -3.15],
    wheelHalfWidth: 1.24,
    headlightY: 0.92,
  },
  "ec3_cop_car.glb": {
    forwardYawOffset: -Math.PI / 2,
    targetLengthM: 4.6,
    widthFactor: 1.0,
    wheelZ: [1.42, -1.42],
    wheelHalfWidth: 0.88,
    headlightY: 0.66,
  },
  "ec_scifi_car.glb": {
    forwardYawOffset: Math.PI,
    targetLengthM: 4.6,
    widthFactor: 1.05,
    wheelZ: [1.4, -1.38],
    wheelHalfWidth: 0.86,
    headlightY: 0.56,
  },
  "ec5_convertible.glb": {
    forwardYawOffset: Math.PI,
    targetLengthM: 4.45,
    widthFactor: 0.64,
    wheelZ: [1.35, -1.35],
    wheelHalfWidth: 0.92,
    headlightY: 0.62,
  },
  "ec2_sports_car.glb": {
    forwardYawOffset: 0,
    targetLengthM: 4.55,
    widthFactor: 1.0,
    wheelZ: [1.38, -1.38],
    wheelHalfWidth: 0.92,
    headlightY: 0.58,
  },
  "ec5_ambulance.glb": {
    forwardYawOffset: 0,
    targetLengthM: 5.2,
    widthFactor: 1.0,
    wheelZ: [1.62, -1.62],
    wheelHalfWidth: 1.08,
    headlightY: 0.82,
  },
  "ec2_motorcycle.glb": {
    forwardYawOffset: 0,
    targetLengthM: 2.25,
    widthFactor: 1.0,
    wheelZ: [0.74, -0.72],
    wheelHalfWidth: 0,
    headlightY: 0.84,
  },
  "in_auto_rickshaw.glb": {
    forwardYawOffset: 0,
    targetLengthM: 2.85,
    widthFactor: 1.0,
    wheelZ: [0.96, -0.82],
    wheelHalfWidth: 0.72,
    headlightY: 0.78,
  },
};

export function getVehicleOrientationSpec(file: string): VehicleOrientationSpec {
  return (
    VEHICLE_ORIENTATION_SPECS[file] ?? {
      forwardYawOffset: 0,
      targetLengthM: 4.5,
      widthFactor: 1.0,
      wheelZ: [1.35, -1.35],
      wheelHalfWidth: 0.88,
      headlightY: 0.65,
    }
  );
}
