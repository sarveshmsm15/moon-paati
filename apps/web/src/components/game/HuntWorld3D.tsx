"use client";

import React, { useMemo } from "react";
import { HUNT_MINING_NODES, HUNT_ZONES } from "@moon-paati/game-core";
import { DistanceCull } from "./DistanceCull";
import { GlbModel } from "./GlbModel";

/**
 * Distance-culled 3D expansion for The Great Lunar Ingredient Hunt
 * powered by 29 Blender-optimized CC0 / CC BY 3.0 Poly.pizza GLBs:
 * - Geodesic Mega Greenhouse Colony (pp_geodesic_dome, pp_greenhouse, pp_crops, pp_flowers, crops)
 * - Crystal Caverns & Rock Titan / Guardian (pp_stalactites, pp_rock_titan, pp_spider, pp_crystal)
 * - Alien Hive & Alien Queen Worm (pp_alien_worm, pp_alien_scout, pp_sky_stalker, pp_thorn_beast)
 * - Ancient Moon Temple Vault (pp_temple, pp_chest, pp_crown, pp_shield, pp_jewel)
 * - Meteor Valley & Gear Outpost (pp_meteorite, pp_pickaxe, pp_blaster, pp_radar, pp_coin)
 */
function HuntWorld3DInner() {
  const megaGreenhouse = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "mega_greenhouse")!,
    []
  );
  const crystalCave = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "crystal_cave")!,
    []
  );
  const alienHive = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "alien_hive")!,
    []
  );
  const ancientTemple = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "ancient_temple")!,
    []
  );
  const meteorValley = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "meteor_valley")!,
    []
  );
  const bioForest = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "bio_forest")!,
    []
  );
  const goldMine = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "gold_mine")!,
    []
  );
  const frozenCrater = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "frozen_crater")!,
    []
  );
  const shipWreck = useMemo(
    () => HUNT_ZONES.find((z) => z.id === "ship_wreck")!,
    []
  );

  return (
    <group>
      {/* 1. Mega Greenhouse Colony (Real Geodesic Dome, Greenhouse, Crops & Thorn Beast) */}
      <DistanceCull center={megaGreenhouse.pos} maxDist={260}>
        <group position={megaGreenhouse.pos}>
          <GlbModel file="pp_geodesic_dome.glb" scale={1.1} />
          <group position={[-15, 0, 8]}>
            <GlbModel file="pp_greenhouse.glb" />
          </group>
          <group position={[12, 0, 8]}>
            <GlbModel file="pp_crops.glb" />
          </group>
          <group position={[9, 0, -9]}>
            <GlbModel file="pp_flowers.glb" />
          </group>
          {/* Real produce display along colony walkway */}
          <group position={[-5, 0.2, 11]}><GlbModel file="pp_tomato.glb" /></group>
          <group position={[-3, 0.2, 11]}><GlbModel file="pp_carrot.glb" /></group>
          <group position={[-1, 0.2, 11]}><GlbModel file="pp_pumpkin.glb" /></group>
          <group position={[1, 0.2, 11]}><GlbModel file="pp_corn.glb" /></group>
          <group position={[3, 0.2, 11]}><GlbModel file="pp_potato.glb" /></group>
          <group position={[5, 0.2, 11]}><GlbModel file="pp_apple.glb" /></group>
          {/* Thorn Beast Flora Guardian */}
          <group position={[14, 0, -14]}>
            <GlbModel file="pp_thorn_beast.glb" />
            <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[2.2, 2.7, 24]} />
              <meshBasicMaterial color="#f472b6" transparent opacity={0.65} side={2} />
            </mesh>
          </group>
        </group>
      </DistanceCull>

      {/* 2. Crystal Caverns & Ancient Crystal Guardian / Rock Titan Boss */}
      <DistanceCull center={crystalCave.pos} maxDist={260}>
        <group position={crystalCave.pos}>
          <GlbModel file="pp_stalactites.glb" scale={1.15} />
          <group position={[-7, 0, 4]}>
            <GlbModel file="pp_crystal.glb" />
          </group>
          <group position={[7, 0, -5]}>
            <GlbModel file="pp_mushroom.glb" />
          </group>
          <group position={[6, 0, 6]}>
            <GlbModel file="pp_rock_titan.glb" scale={1.3} />
            <mesh position={[0, 0.15, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <ringGeometry args={[4.4, 5.1, 24]} />
              <meshBasicMaterial color="#22d3ee" transparent opacity={0.7} side={2} />
            </mesh>
          </group>
          <group position={[-6, 0, -6]}>
            <GlbModel file="pp_spider.glb" />
          </group>
        </group>
      </DistanceCull>

      {/* 3. Alien Hive Territory & Alien Queen Worm Boss */}
      <DistanceCull center={alienHive.pos} maxDist={260}>
        <group position={alienHive.pos}>
          <GlbModel file="pp_alien_worm.glb" scale={1.45} />
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[5.8, 6.6, 28]} />
            <meshBasicMaterial color="#d946ef" transparent opacity={0.7} side={2} />
          </mesh>
          <group position={[8, 0, 4]}>
            <GlbModel file="pp_alien_scout.glb" />
          </group>
          <group position={[-7, 4.2, 5]}>
            <GlbModel file="pp_sky_stalker.glb" />
          </group>
          <group position={[-8, 0, -6]}>
            <GlbModel file="pp_spider.glb" />
          </group>
        </group>
      </DistanceCull>

      {/* 4. Ancient Moon Temple Stealth Vault & Royal Treasures */}
      <DistanceCull center={ancientTemple.pos} maxDist={240}>
        <group position={ancientTemple.pos}>
          <GlbModel file="pp_temple.glb" scale={1.2} />
          <group position={[0, 0.15, 9]}>
            <GlbModel file="pp_chest.glb" />
          </group>
          <group position={[3, 1.1, 9]}>
            <GlbModel file="pp_crown.glb" />
          </group>
          <group position={[-3, 1.0, 9]}>
            <GlbModel file="pp_shield.glb" />
          </group>
          <group position={[0, 2.2, 9]}>
            <GlbModel file="pp_jewel.glb" />
          </group>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[8.4, 9.2, 24]} />
            <meshBasicMaterial color="#facc15" transparent opacity={0.7} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 5. Meteor Valley Outpost (Meteorite, Radar, Blaster, Pickaxe & Coin) */}
      <DistanceCull center={meteorValley.pos} maxDist={220}>
        <group position={meteorValley.pos}>
          <GlbModel file="pp_meteorite.glb" scale={1.35} />
          <group position={[7, 0, 4]}>
            <GlbModel file="pp_radar.glb" />
          </group>
          <group position={[-5, 0.6, 5]}>
            <GlbModel file="pp_pickaxe.glb" />
          </group>
          <group position={[-3, 0.8, 5]}>
            <GlbModel file="pp_blaster.glb" />
          </group>
          <group position={[3, 1.2, 6]}>
            <GlbModel file="pp_coin.glb" />
          </group>
        </group>
      </DistanceCull>

      {/* 6. Bioluminescent Forest (Kenney CC0 + Poly.pizza Flora & Alien) */}
      <DistanceCull center={bioForest.pos} maxDist={230}>
        <group position={bioForest.pos}>
          <GlbModel file="pp_flowers.glb" scale={2.2} />
          <group position={[6, 0, -5]}>
            <GlbModel file="pp_thorn_beast.glb" />
          </group>
          <group position={[-6, 0, 4]}>
            <GlbModel file="kn_bridge_stone.glb" scale={2.2} />
          </group>
          <group position={[4, 0, 6]}>
            <GlbModel file="ks_alien.glb" scale={2.1} />
          </group>
          <group position={[-5, 0, -7]}>
            <GlbModel file="pp_mushroom.glb" scale={1.9} />
          </group>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[7.2, 7.9, 24]} />
            <meshBasicMaterial color="#10b981" transparent opacity={0.68} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 7. Underground Gold Mine (Modular Gate, Chests, Barrels & Pickaxe) */}
      <DistanceCull center={goldMine.pos} maxDist={230}>
        <group position={goldMine.pos}>
          <GlbModel file="km_gate.glb" scale={2.4} />
          <group position={[-6, 0, 5]}>
            <GlbModel file="kv_chest.glb" scale={2.0} />
          </group>
          <group position={[6, 0, 5]}>
            <GlbModel file="kv_barrel.glb" scale={2.0} />
          </group>
          <group position={[0, 0.4, 8]}>
            <GlbModel file="pp_pickaxe.glb" scale={1.4} />
          </group>
          <group position={[8, 0, -4]}>
            <GlbModel file="km_cables.glb" scale={2.0} />
          </group>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[7.6, 8.3, 24]} />
            <meshBasicMaterial color="#eab308" transparent opacity={0.68} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 8. Frozen Ice Crater (Modular Corridor, Stalactites & Thermal Crystals) */}
      <DistanceCull center={frozenCrater.pos} maxDist={230}>
        <group position={frozenCrater.pos}>
          <GlbModel file="pp_stalactites.glb" scale={1.25} />
          <group position={[7, 0, 2]}>
            <GlbModel file="km_corridor_wide.glb" scale={2.0} />
          </group>
          <group position={[-6, 0, 6]}>
            <GlbModel file="pp_crystal.glb" scale={1.6} />
          </group>
          <group position={[2, 0, -7]}>
            <GlbModel file="pp_mushroom.glb" scale={1.8} />
          </group>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[7.5, 8.2, 24]} />
            <meshBasicMaterial color="#67e8f9" transparent opacity={0.7} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 9. Ancient Spaceship Wreckage (Corridors, Barrels, Boxes & Scout) */}
      <DistanceCull center={shipWreck.pos} maxDist={230}>
        <group position={shipWreck.pos}>
          <GlbModel file="km_corridor_junction.glb" scale={2.2} />
          <group position={[7, 0, 4]}>
            <GlbModel file="ks_corridor_open.glb" scale={2.4} />
          </group>
          <group position={[-6, 0, 5]}>
            <GlbModel file="kv_box_large_open.glb" scale={2.0} />
          </group>
          <group position={[2, 0, 8]}>
            <GlbModel file="ks_astronauta.glb" scale={2.0} />
          </group>
          <group position={[-7, 0, -6]}>
            <GlbModel file="ks_bones.glb" scale={2.4} />
          </group>
          <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[8.0, 8.7, 24]} />
            <meshBasicMaterial color="#f43f5e" transparent opacity={0.7} side={2} />
          </mesh>
        </group>
      </DistanceCull>

      {/* 10. Glowing Mining Nodes with real crystal/jewel/meteorite GLBs */}
      {HUNT_MINING_NODES.map((node) => (
        <DistanceCull key={node.id} center={node.pos} maxDist={200}>
          <group position={node.pos}>
            <GlbModel
              file={
                node.rarity === "legendary"
                  ? "pp_jewel.glb"
                  : node.itemId === "meteorite_fragment"
                  ? "pp_meteorite.glb"
                  : "pp_crystal.glb"
              }
            />
          </group>
        </DistanceCull>
      ))}
    </group>
  );
}

export const HuntWorld3D = React.memo(HuntWorld3DInner);
