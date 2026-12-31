import { describe, expect, it } from "vitest";
import * as THREE from "three";
import {
  collectProceduralHumanLimbs,
  computeHumanRigNormalization,
  getVehicleOrientationSpec,
} from "./earthCharacterAndVehicleRigs";

describe("Phase 15 earthCharacterAndVehicleRigs", () => {
  it("detects and rotates horizontal (+Z lying) human rig upright to +Y grounded at y=0", () => {
    const root = new THREE.Group();
    const foot = new THREE.Object3D();
    foot.name = "LeftToe_01";
    foot.position.set(0, 0.45, 0);
    const head = new THREE.Object3D();
    head.name = "Head_02";
    head.position.set(0, 0.45, 1.5);
    root.add(foot, head);

    const norm = computeHumanRigNormalization(root, 1.68);
    expect(norm.detectedAxis).toBe("z");
    expect(norm.rotX).toBeCloseTo(-Math.PI / 2, 4);
    expect(norm.scale).toBeCloseTo(1.68 / (1.5 * 1.12), 2);
  });

  it("orients X-aligned vehicles (ec2_city_bus, ec4_tesla, ec3_taxi) forward along +Z", () => {
    expect(getVehicleOrientationSpec("ec2_city_bus.glb").forwardYawOffset).toBeCloseTo(-Math.PI / 2, 4);
    expect(getVehicleOrientationSpec("ec4_tesla.glb").forwardYawOffset).toBeCloseTo(-Math.PI / 2, 4);
    expect(getVehicleOrientationSpec("ec3_taxi.glb").forwardYawOffset).toBeCloseTo(-Math.PI / 2, 4);
    expect(getVehicleOrientationSpec("ec_scifi_car.glb").forwardYawOffset).toBeCloseTo(Math.PI, 4);
  });

  it("collects procedural human skeleton limbs cleanly", () => {
    const root = new THREE.Group();
    const spine = new THREE.Object3D();
    spine.name = "ValveBiped.Bip01_Spine1_37";
    const arm = new THREE.Object3D();
    arm.name = "Base Human_L_Upperarm";
    root.add(spine, arm);
    const limbs = collectProceduralHumanLimbs(root);
    expect(limbs.spine).toBe(spine);
    expect(limbs.leftArm).toBe(arm);
  });
});
