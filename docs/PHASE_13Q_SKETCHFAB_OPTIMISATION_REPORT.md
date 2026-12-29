# Phase 13Q-ASSET — Optimisation Report

Real output from `node scripts/sketchfab-asset-validator.mjs` on all **823** local GLBs (`345.5 MB` total):
- **Valid GLB 2.0 files:** **823 / 823** (0 invalid)
- **Warn tier (`2–5 MB`):** **39** files
- **Heavy tier (`> 5 MB`):** **4** files (prime candidates for future Blender/glTF-Transform optimisation):
  1. `in_banyan_tree.glb` — `7.83 MB` (`4,008` meshes, 4 mats, 6 textures)
  2. `ws_space_hangar.glb` — `6.30 MB` (`67` meshes, 21 mats, 58 textures)
  3. `user_classic_manor.glb` — `5.61 MB` (`412` meshes, 100 mats, 99 textures)
  4. `se3_floating_island.glb` — `5.35 MB` (`880` meshes, 17 mats, 0 textures)
- Previously atlas-baked `optimized/in_railway_station_atlas.glb` remains preserved.
